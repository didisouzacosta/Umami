// Envio de e-mail do fork (o Umami original não envia e-mail). Uma porta só, `sendMail`, com o
// provedor escolhido pelo ambiente:
//   1. MAIL_PROVIDER explícito (mailer | cloudflare | log), senão
//   2. binding MAILER: o Mailer compartilhado, por RPC (só Workers da mesma conta);
//   3. binding EMAIL: o send_email do Cloudflare Email Service, com o remetente em MAIL_FROM;
//   4. fora de produção: log no console (para o dev ler o código de acesso);
//   5. em produção sem nada disso: not_configured.
// `sendMail` nunca lança erro e nunca põe destinatário, assunto ou corpo no log.

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Tipo do e-mail (ex.: `login-code`): vai como rótulo para o Mailer; nunca dado pessoal. */
  tag: string;
}

export type MailErrorCode = 'invalid_message' | 'not_configured' | 'refused' | 'send_failed';

export type MailResult = { ok: true } | { ok: false; code: MailErrorCode };

export interface MailEnvironment {
  bindings: Record<string, unknown>;
  vars: Record<string, string | undefined>;
  production: boolean;
}

export interface MailProvider {
  readonly name: 'mailer' | 'cloudflare' | 'log';
  send(message: MailMessage): Promise<MailResult>;
}

interface MailerBinding {
  send(input: {
    project: string;
    to: string;
    subject: string;
    text: string;
    html?: string;
    tags: { name: string; value: string }[];
  }): Promise<{ ok: boolean }>;
}

interface Address {
  email: string;
  name?: string;
}

interface SendEmailBinding {
  send(message: {
    from: Address;
    to: string[];
    subject: string;
    text: string;
    html?: string;
  }): Promise<unknown>;
}

const DEFAULT_MAILER_PROJECT = 'umami';
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;
const LINE_BREAK = /[\r\n]/;
const TAG_PATTERN = /^[a-z0-9-]{1,64}$/;

function hasSend(value: unknown): value is { send: (...args: unknown[]) => Promise<unknown> } {
  return typeof (value as { send?: unknown } | undefined)?.send === 'function';
}

function parseAddress(value: string | undefined): Address | null {
  const input = value?.trim();

  if (!input || LINE_BREAK.test(input)) {
    return null;
  }

  const named = input.match(/^(.+?)\s*<([^<>]+)>$/);
  const email = (named ? named[2] : input).trim();

  if (!EMAIL_PATTERN.test(email)) {
    return null;
  }

  const name = named?.[1].trim().replace(/^"(.*)"$/, '$1');

  return name ? { email, name } : { email };
}

function maskEmail(email: string): string {
  return email.replace(/^(.{1,2}).*(@.+)$/, '$1***$2');
}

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

function mailerProvider(binding: MailerBinding, project: string): MailProvider {
  return {
    name: 'mailer',
    async send(message) {
      const result = await binding.send({
        project,
        to: message.to,
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
        tags: [{ name: 'type', value: message.tag }],
      });

      return result?.ok ? { ok: true } : { ok: false, code: 'refused' };
    },
  };
}

function cloudflareProvider(binding: SendEmailBinding, from: Address): MailProvider {
  return {
    name: 'cloudflare',
    async send(message) {
      await binding.send({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
      });

      return { ok: true };
    },
  };
}

const logProvider: MailProvider = {
  name: 'log',
  async send(message) {
    // Só fora de produção (resolveMailProvider garante): o dev precisa ler o código no terminal.
    console.info('[mail:log]', {
      to: maskEmail(message.to),
      subject: message.subject,
      tag: message.tag,
      text: message.text,
    });

    return { ok: true };
  },
};

export function resolveMailProvider({
  bindings,
  vars,
  production,
}: MailEnvironment): MailProvider | null {
  const mailer = hasSend(bindings.MAILER)
    ? mailerProvider(
        bindings.MAILER as unknown as MailerBinding,
        vars.MAILER_PROJECT?.trim() || DEFAULT_MAILER_PROJECT,
      )
    : null;

  const from = parseAddress(vars.MAIL_FROM);
  const cloudflare =
    hasSend(bindings.EMAIL) && from
      ? cloudflareProvider(bindings.EMAIL as unknown as SendEmailBinding, from)
      : null;

  const log = production ? null : logProvider;

  switch (vars.MAIL_PROVIDER?.trim()) {
    case undefined:
    case '':
      return mailer ?? cloudflare ?? log;
    case 'mailer':
      return mailer;
    case 'cloudflare':
      return cloudflare;
    case 'log':
      return log;
    default:
      // Valor errado desligaria o e-mail sem rastro; o valor da configuração não é dado pessoal.
      console.warn('[mail] unknown MAIL_PROVIDER', { value: vars.MAIL_PROVIDER });
      return null;
  }
}

const CLOUDFLARE_CONTEXT = Symbol.for('__cloudflare-context__');

/** Bindings e variáveis do pedido atual no Worker (como em `src/lib/prisma.ts`), ou do processo. */
export function currentMailEnvironment(): MailEnvironment {
  const context = (globalThis as Record<symbol, unknown>)[CLOUDFLARE_CONTEXT] as
    | { env?: Record<string, unknown> }
    | undefined;
  const workerEnv = context?.env ?? {};

  const readVar = (key: string) => {
    const value = workerEnv[key];
    return typeof value === 'string' ? value : process.env[key];
  };

  return {
    bindings: workerEnv,
    vars: {
      MAIL_PROVIDER: readVar('MAIL_PROVIDER'),
      MAIL_FROM: readVar('MAIL_FROM'),
      MAILER_PROJECT: readVar('MAILER_PROJECT'),
    },
    production: process.env.NODE_ENV === 'production',
  };
}

export async function sendMail(
  message: MailMessage,
  environment: MailEnvironment = currentMailEnvironment(),
): Promise<MailResult> {
  if (!isValidMessage(message)) {
    return { ok: false, code: 'invalid_message' };
  }

  const provider = resolveMailProvider(environment);

  if (!provider) {
    return { ok: false, code: 'not_configured' };
  }

  try {
    return await provider.send(message);
  } catch (error) {
    // Só o provedor, o tipo do e-mail e a classe do erro: a mensagem do erro pode trazer o destinatário.
    console.error('[mail] send failed', {
      provider: provider.name,
      tag: message.tag,
      error: error instanceof Error ? error.name : 'unknown',
    });

    return { ok: false, code: 'send_failed' };
  }
}
