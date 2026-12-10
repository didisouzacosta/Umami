// Núcleo do Magic Link (UMI-4.2): pedir um link e consumir o token. Sem rotas nem telas.
//
// - requestMagicLink devolve sempre o mesmo resultado e nunca lança: quem chama (a rota) não pode
//   saber se o e-mail existe, se o limite foi atingido ou se o envio falhou.
// - O link vai sempre para o e-mail gravado no banco, é montado a partir de APP_URL e sai só pela
//   porta `sendMail` de `@/lib/mail`, sem conhecer o provedor.
// - Nada de e-mail, token ou link em log.
// - Primeiro acesso: enquanto nenhum usuário tiver o ADMIN_EMAIL (segredo do Worker), o link pedido
//   com ele entra como o admin mais antigo (se esse admin ainda não tem e-mail), e o e-mail é
//   gravado no consumo.
import { ROLES } from '@/lib/constants';
import { currentMailEnvironment, type MailEnvironment, sendMail } from '@/lib/mail';
import { EMAIL_PATTERN, normalizeEmail } from '@/lib/mail/address';
import { getUserByEmail, updateUserEmail } from '@/queries/prisma/user';
import { buildMagicLinkUrl, resolveAppUrl } from './app-url';
import { loadLocaleMessages, renderMagicLinkEmail } from './messages';
import {
  consumeMagicLinkTokenHash,
  getMagicLinkUser,
  getOldestAdmin,
  issueMagicLinkToken,
  type MagicLinkUser,
  TOKEN_TTL_MINUTES,
} from './store';
import { generateToken, hashToken, isTokenFormat } from './token';

export type { MagicLinkUser } from './store';

/** O único resultado de `requestMagicLink`, exista o e-mail ou não. */
export const MAGIC_LINK_REQUESTED = Object.freeze({ ok: true as const });

const MAX_EMAIL_LENGTH = 255;

function toValidEmail(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const email = normalizeEmail(value);

  return email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email) ? email : null;
}

function getAdminEmail(environment: MailEnvironment): string | null {
  return toValidEmail(environment.vars.ADMIN_EMAIL);
}

/** Para quem vai o link e de qual usuário é o token; null quando não há o que enviar. */
async function findRecipient(
  email: string,
  environment: MailEnvironment,
): Promise<{ userId: string; email: string } | null> {
  const user = await getUserByEmail(email);

  if (user) {
    // A busca é por igualdade exata na coluna única: `email` é o valor gravado, byte a byte, e
    // não o texto digitado (que o normalizeEmail já transformou).
    return { userId: user.id, email };
  }

  if (email !== getAdminEmail(environment)) {
    return null;
  }

  const admin = await getOldestAdmin();

  // Um admin mais antigo que já tem outro e-mail não é tomado pelo ADMIN_EMAIL.
  return admin && admin.email === null ? { userId: admin.id, email } : null;
}

async function deliver(input: string, locale: string | undefined, environment: MailEnvironment) {
  const email = toValidEmail(input);

  if (!email) {
    return;
  }

  const appUrl = resolveAppUrl(environment.vars, environment.production);

  if (!appUrl) {
    console.warn('[magic-link] APP_URL is missing or invalid; no link was sent');
    return;
  }

  const recipient = await findRecipient(email, environment);

  if (!recipient) {
    return;
  }

  const token = generateToken();

  if (!(await issueMagicLinkToken(recipient.userId, hashToken(token), new Date()))) {
    return;
  }

  const content = await renderMagicLinkEmail(
    locale,
    buildMagicLinkUrl(appUrl, token),
    TOKEN_TTL_MINUTES,
    name => loadLocaleMessages(name, environment),
  );
  const result = await sendMail(
    { to: recipient.email, ...content, tag: 'magic-link' },
    environment,
  );

  if ('code' in result) {
    console.warn('[magic-link] email not sent', { code: result.code });
  }
}

/**
 * Pede um link para o e-mail. Devolve sempre MAGIC_LINK_REQUESTED e nunca lança.
 *
 * O tempo, porém, não é igual: só um e-mail cadastrado passa pela transação e pelo envio. Por
 * isso a rota não espera esta função para responder: responde na hora e a roda em segundo plano
 * (`after()` do Next ou `ctx.waitUntil` do Worker), senão a latência revela se a conta existe.
 */
export async function requestMagicLink(
  email: string,
  locale?: string,
  environment: MailEnvironment = currentMailEnvironment(),
): Promise<typeof MAGIC_LINK_REQUESTED> {
  try {
    await deliver(email, locale, environment);
  } catch (error) {
    // Só a classe do erro: a mensagem pode trazer o e-mail.
    console.error('[magic-link] request failed', {
      error: error instanceof Error ? error.name : 'unknown',
    });
  }

  return MAGIC_LINK_REQUESTED;
}

/** Usuário sem e-mail só recebe token pelo primeiro acesso: grava o ADMIN_EMAIL nele, se ainda vale. */
async function claimAdminEmail(
  user: MagicLinkUser,
  environment: MailEnvironment,
): Promise<MagicLinkUser | null> {
  const adminEmail = getAdminEmail(environment);

  if (!adminEmail || user.role !== ROLES.admin) {
    return null;
  }

  const [holder, oldest] = await Promise.all([getUserByEmail(adminEmail), getOldestAdmin()]);

  if (holder || oldest?.id !== user.id) {
    return null;
  }

  try {
    await updateUserEmail(user.id, adminEmail);
  } catch (error) {
    // P2002: outro usuário (inclusive apagado) já tem o e-mail; o primeiro acesso acabou.
    if ((error as { code?: string }).code === 'P2002') {
      return null;
    }

    throw error;
  }

  return { ...user, email: adminEmail };
}

/**
 * Gasta o token, se ainda vale (15 minutos, uso único, atômico), e devolve o usuário; null em
 * qualquer outro caso. O segundo passo (TOTP) e a sessão ficam com quem chama (UMI-4.3).
 */
export async function consumeMagicLink(
  token: string,
  environment: MailEnvironment = currentMailEnvironment(),
): Promise<MagicLinkUser | null> {
  if (!isTokenFormat(token)) {
    return null;
  }

  const userId = await consumeMagicLinkTokenHash(hashToken(token), new Date());
  const user = userId ? await getMagicLinkUser(userId) : null;

  if (!user) {
    return null;
  }

  return user.email ? user : claimAdminEmail(user, environment);
}
