// Acesso ao banco do Magic Link (tabela magic_link_token, UMI-4.1). Cada operação que decide
// alguma coisa é atômica no Postgres: a emissão roda numa transação serializável e o consumo é
// um único UPDATE ... RETURNING condicionado a "não usado e não expirado".
import { Prisma } from '@/generated/prisma/client';
import { ROLES } from '@/lib/constants';
import { uuid } from '@/lib/crypto';
import prisma from '@/lib/prisma';
import { TOKEN_TTL_MINUTES } from './ttl';

export { TOKEN_TTL_MINUTES };
export const MAX_TOKENS_PER_WINDOW = 3;
export const WINDOW_MINUTES = 15;

const MINUTE = 60 * 1000;
const MAX_RETRIES = 3;

export interface MagicLinkUser {
  id: string;
  username: string;
  role: string;
  email: string | null;
  createdAt: Date | null;
  twoFactorRequired: boolean;
}

/**
 * Emite um token para o usuário: confere o limite de pedidos na janela, apaga os que já saíram
 * dela, invalida os anteriores ainda válidos e grava o novo (só o hash). Devolve false quando o
 * limite foi atingido ou a disputa com outro pedido não se resolveu: nada é emitido.
 */
export async function issueMagicLinkToken(
  userId: string,
  tokenHash: string,
  now: Date,
): Promise<boolean> {
  const windowStart = new Date(now.getTime() - WINDOW_MINUTES * MINUTE);

  for (let retries = 0; retries < MAX_RETRIES; retries++) {
    try {
      // prisma.transaction aceita `any` (lote ou callback); o callback devolve o próprio retorno.
      return await (prisma.transaction(
        async (tx: Prisma.TransactionClient): Promise<boolean> => {
          const recent = await tx.magicLinkToken.count({
            where: { userId, createdAt: { gt: windowStart } },
          });

          if (recent >= MAX_TOKENS_PER_WINDOW) {
            return false;
          }

          // Fora da janela e expirado, o token não conta mais para o limite nem vale para entrar.
          await tx.magicLinkToken.deleteMany({
            where: { userId, createdAt: { lt: windowStart }, expiresAt: { lte: now } },
          });
          // Invalida sem apagar: os anteriores continuam contando para o limite.
          await tx.magicLinkToken.updateMany({
            where: { userId, usedAt: null, expiresAt: { gt: now } },
            data: { expiresAt: now },
          });
          await tx.magicLinkToken.create({
            data: {
              id: uuid(),
              userId,
              tokenHash,
              expiresAt: new Date(now.getTime() + TOKEN_TTL_MINUTES * MINUTE),
              createdAt: now,
            },
          });

          return true;
        },
        // Serializável: dois pedidos simultâneos não passam juntos pela contagem do limite.
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      ) as unknown as Promise<boolean>);
    } catch (error) {
      // P2034: conflito de serialização. P2002: colisão de id ou hash (praticamente impossível).
      const code = (error as { code?: string }).code;

      if (code === 'P2034' || code === 'P2002') {
        continue;
      }

      throw error;
    }
  }

  // Sob disputa persistente, não emite (falha fechada).
  return false;
}

/** Marca o token como usado se ainda vale, numa instrução só; devolve o dono, ou null. */
export async function consumeMagicLinkTokenHash(
  tokenHash: string,
  now: Date,
): Promise<string | null> {
  const [token] = await prisma.client.magicLinkToken.updateManyAndReturn({
    where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
    select: { userId: true },
  });

  return token?.userId ?? null;
}

export async function getMagicLinkUser(userId: string): Promise<MagicLinkUser | null> {
  return prisma.client.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: {
      id: true,
      username: true,
      role: true,
      email: true,
      createdAt: true,
      twoFactorRequired: true,
    },
  });
}

/** O admin mais antigo ainda ativo: o alvo do primeiro acesso pelo ADMIN_EMAIL. */
export async function getOldestAdmin(): Promise<{ id: string; email: string | null } | null> {
  return prisma.client.user.findFirst({
    where: { role: ROLES.admin, deletedAt: null },
    orderBy: { createdAt: 'asc' },
    select: { id: true, email: true },
  });
}
