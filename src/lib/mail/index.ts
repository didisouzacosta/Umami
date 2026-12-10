// Envio de e-mail do fork (o Umami original não envia e-mail). Uma porta só, `sendMail`, que não
// conhece nenhum provedor: os adaptadores ficam em `./providers`, cada um como uma fábrica que lê a
// própria configuração do ambiente. A escolha:
//   1. MAIL_PROVIDER explícito, pelo nome da fábrica (um nome desconhecido gera aviso), senão
//   2. a primeira fábrica configurada, na ordem de `./providers/index.ts`;
//   3. fábricas com `allowedInProduction: false` (o log) nunca entram em produção;
//   4. nada configurado: not_configured.
// Se o provedor escolhido falhar, a resposta é send_failed, sem tentar o próximo.
// `sendMail` nunca lança erro e nunca põe destinatário, assunto ou corpo no log.
import { EMAIL_PATTERN, LINE_BREAK } from './address';
import { mailProviders } from './providers';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Tipo do e-mail (ex.: `login-code`): vai como rótulo para o provedor; nunca dado pessoal. */
  tag: string;
}

export type MailErrorCode = 'invalid_message' | 'not_configured' | 'refused' | 'send_failed';

export type MailResult = { ok: true } | { ok: false; code: MailErrorCode };

/** Todo o ambiente do pedido: bindings do Worker e variáveis (do Worker ou do processo). */
export interface MailEnvironment {
  bindings: Record<string, unknown>;
  vars: Record<string, string | undefined>;
  production: boolean;
}

export interface MailProvider {
  readonly name: string;
  send(message: MailMessage): Promise<MailResult>;
}

/**
 * Adaptador plugável: devolve o provedor pronto, ou null se o ambiente não o configura. O `name`
 * é o valor de MAIL_PROVIDER e deve ser o mesmo do provedor devolvido (que aparece no log).
 */
export interface MailProviderFactory {
  readonly name: string;
  readonly allowedInProduction: boolean;
  create(environment: MailEnvironment): MailProvider | null;
}

const TAG_PATTERN = /^[a-z0-9-]{1,64}$/;

function isValidMessage(message: MailMessage): boolean {
  return (
    EMAIL_PATTERN.test(message.to) &&
    !LINE_BREAK.test(message.to) &&
    Boolean(message.subject) &&
    !LINE_BREAK.test(message.subject) &&
    Boolean(message.text) &&
    TAG_PATTERN.test(message.tag)
  );
}

export function resolveMailProvider(
  environment: MailEnvironment,
  providers: readonly MailProviderFactory[] = mailProviders,
): MailProvider | null {
  const allowed = (factory: MailProviderFactory) =>
    factory.allowedInProduction || !environment.production;
  const requested = environment.vars.MAIL_PROVIDER?.trim();

  if (!requested) {
    for (const factory of providers.filter(allowed)) {
      const provider = factory.create(environment);

      if (provider) {
        return provider;
      }
    }

    return null;
  }

  const factory = providers.find(({ name }) => name === requested);

  if (!factory) {
    // Valor errado desligaria o e-mail sem rastro; o valor da configuração não é dado pessoal.
    console.warn('[mail] unknown MAIL_PROVIDER', { value: environment.vars.MAIL_PROVIDER });
    return null;
  }

  return allowed(factory) ? factory.create(environment) : null;
}

const CLOUDFLARE_CONTEXT = Symbol.for('__cloudflare-context__');

/** Bindings e variáveis do pedido atual no Worker (como em `src/lib/prisma.ts`), ou do processo. */
export function currentMailEnvironment(): MailEnvironment {
  const context = (globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT] as
    | { env?: Record<string, unknown> }
    | undefined;
  const workerEnv = context?.env ?? {};
  const vars: Record<string, string | undefined> = { ...process.env };

  // A variável do Worker vence a do processo; bindings (objetos) não são variáveis.
  for (const [key, value] of Object.entries(workerEnv)) {
    if (typeof value === 'string') {
      vars[key] = value;
    }
  }

  return {
    bindings: workerEnv,
    vars,
    production: process.env.NODE_ENV === 'production',
  };
}

export async function sendMail(
  message: MailMessage,
  environment: MailEnvironment = currentMailEnvironment(),
  providers: readonly MailProviderFactory[] = mailProviders,
): Promise<MailResult> {
  if (!isValidMessage(message)) {
    return { ok: false, code: 'invalid_message' };
  }

  let provider: MailProvider | null = null;

  try {
    // A fábrica também roda aqui dentro: um adaptador que lança ao ler a configuração não pode
    // quebrar a promessa de que `sendMail` nunca lança.
    provider = resolveMailProvider(environment, providers);

    if (!provider) {
      return { ok: false, code: 'not_configured' };
    }

    return await provider.send(message);
  } catch (error) {
    // Só o provedor, o tipo do e-mail e a classe do erro: a mensagem do erro pode trazer o destinatário.
    console.error('[mail] send failed', {
      provider: provider?.name ?? 'unresolved',
      tag: message.tag,
      error: error instanceof Error ? error.name : 'unknown',
    });

    return { ok: false, code: 'send_failed' };
  }
}
