// Abre a sessão de quem confirmou o Magic Link (UMI-4.3). É a lógica que ficava em
// POST /api/auth/login, que agora responde 410: o formato da resposta não mudou.
//
// - Com TOTP ativo, devolve só o partial token (5 minutos); a sessão abre em /api/2fa/verify.
// - Com 2FA obrigatório e ainda não configurado, a sessão fica limitada à configuração
//   (`twoFactorSetup`).
// - O token fica preso ao hash da senha (`pwd`): gerar uma senha nova derruba as sessões.
import { saveAuth } from '@/lib/auth';
import { PARTIAL_AUTH_TOKEN_TYPE, ROLES } from '@/lib/constants';
import { hash, secret } from '@/lib/crypto';
import { createSecureToken } from '@/lib/jwt';
import { addTeamBillingStatus } from '@/lib/load';
import { hasDefaultPassword } from '@/lib/password';
import prisma from '@/lib/prisma';
import redis from '@/lib/redis';
import { json, serviceUnavailable } from '@/lib/response';
import { getTwoFactorConfigurationError, isTwoFactorConfigured } from '@/lib/two-factor/crypto';
import { getTwoFactorRequiredReason } from '@/lib/two-factor/policy';
import { getAllUserTeams } from '@/queries/prisma';

export interface SessionUser {
  id: string;
  username: string;
  password: string;
  role: string;
  createdAt: Date | null;
}

export async function openSession(user: SessionUser): Promise<Response> {
  const { id, username, role, createdAt } = user;
  const passwordChangeRequired = hasDefaultPassword(user);
  const cloudMode = !!process.env.CLOUD_MODE;

  const twoFactor = !cloudMode
    ? await prisma.client.twoFactorAuth.findUnique({ where: { userId: id } })
    : null;

  if (twoFactor?.isEnabled) {
    if (!isTwoFactorConfigured()) {
      return serviceUnavailable(getTwoFactorConfigurationError());
    }

    const partialToken = createSecureToken(
      { userId: id, type: PARTIAL_AUTH_TOKEN_TYPE },
      secret(),
      { expiresIn: '5m' },
    );

    return json({ requiresTwoFactor: true, partialToken });
  }

  // 2FA is required but not set up yet: the session is limited to the setup routes until it is.
  const twoFactorSetup =
    !cloudMode && isTwoFactorConfigured() && !!(await getTwoFactorRequiredReason(id));

  // Bind token to password hash so a password change invalidates old tokens.
  const pwd = hash(user.password);
  const session = { userId: id, role, pwd, ...(twoFactorSetup && { twoFactorSetup }) };

  const token = redis.enabled ? await saveAuth(session) : createSecureToken(session, secret());

  const teams = await addTeamBillingStatus(await getAllUserTeams(id));

  return json({
    token,
    user: {
      id,
      username,
      role,
      createdAt,
      isAdmin: role === ROLES.admin,
      passwordChangeRequired,
      teams,
    },
  });
}
