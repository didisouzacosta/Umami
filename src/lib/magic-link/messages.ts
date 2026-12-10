// Textos do e-mail do Magic Link, do i18n (`magicLink.*` em public/intl/messages), no idioma da tela
// e com o inglês como reserva. O inglês já está no bundle (src/i18n/request.ts); os outros 53
// idiomas não entram no Worker (o bundle beira o limite): são lidos dos assets estáticos na hora.
import type { MailEnvironment } from '@/lib/mail';
import enUS from '../../../public/intl/messages/en-US.json';

export const MAGIC_LINK_MESSAGE_KEYS = [
  'email-subject',
  'email-intro',
  'email-action',
  'email-ignore',
] as const;

type MessageKey = (typeof MAGIC_LINK_MESSAGE_KEYS)[number];
type Messages = Record<MessageKey, string>;

export type LocaleLoader = (locale: string) => Promise<unknown>;

export interface MagicLinkEmail {
  subject: string;
  text: string;
  html: string;
}

const DEFAULT_LOCALE = 'en-US';
// Formato dos arquivos de idioma (ex.: pt-BR). Também impede caminhos como `../`.
const LOCALE_PATTERN = /^[a-z]{2,3}-[A-Z]{2}$/;
const FALLBACK = enUS.magicLink as Messages;

/** Arquivo de idioma pelos assets estáticos (Worker) ou pelo disco (`pnpm dev` / `pnpm start`). */
export async function loadLocaleMessages(
  locale: string,
  environment: MailEnvironment,
): Promise<unknown> {
  const assets = environment.bindings.ASSETS as
    | { fetch(input: string): Promise<Response> }
    | undefined;

  if (typeof assets?.fetch === 'function') {
    // O binding de assets só olha o caminho; o host é simbólico.
    const response = await assets.fetch(`https://assets.local/intl/messages/${locale}.json`);

    return response.ok ? response.json() : null;
  }

  const [{ readFile }, { join }] = await Promise.all([
    import('node:fs/promises'),
    import('node:path'),
  ]);
  const file = join(process.cwd(), 'public', 'intl', 'messages', `${locale}.json`);

  return JSON.parse(await readFile(file, 'utf8'));
}

async function getMessages(locale: string | undefined, load: LocaleLoader): Promise<Messages> {
  if (!locale || locale === DEFAULT_LOCALE || !LOCALE_PATTERN.test(locale)) {
    return FALLBACK;
  }

  let loaded: unknown = null;

  try {
    loaded = await load(locale);
  } catch {
    // Idioma inexistente ou asset fora do ar: fica o inglês.
  }

  const section = (loaded as { magicLink?: Record<string, unknown> } | null)?.magicLink ?? {};

  return Object.fromEntries(
    MAGIC_LINK_MESSAGE_KEYS.map(key => {
      const value = section[key];
      return [key, typeof value === 'string' && value.trim() ? value : FALLBACK[key]];
    }),
  ) as Messages;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function renderMagicLinkEmail(
  locale: string | undefined,
  url: string,
  minutes: number,
  load: LocaleLoader,
): Promise<MagicLinkEmail> {
  const messages = await getMessages(locale, load);
  const intro = messages['email-intro'].replace(/\{minutes\}/g, String(minutes));
  const link = escapeHtml(url);

  return {
    // Assunto numa linha só: a porta recusa quebra de linha (injeção de cabeçalho).
    subject: messages['email-subject'].replace(/[\r\n]+/g, ' '),
    text: [intro, `${messages['email-action']}: ${url}`, messages['email-ignore']].join('\n\n'),
    html: [
      `<p>${escapeHtml(intro)}</p>`,
      `<p><a href="${link}">${escapeHtml(messages['email-action'])}</a></p>`,
      `<p>${link}</p>`,
      `<p>${escapeHtml(messages['email-ignore'])}</p>`,
    ].join('\n'),
  };
}
