// Endereços de e-mail: validação comum à porta (destinatário) e aos adaptadores (remetente, máscara).

export interface Address {
  email: string;
  name?: string;
}

export const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;
export const LINE_BREAK = /[\r\n]/;

/** `Nome <email>` ou só `email`; null se inválido ou com quebra de linha (injeção de cabeçalho). */
export function parseAddress(value: string | undefined): Address | null {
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

/** `pessoa@exemplo.com` → `pe***@exemplo.com`: o que pode aparecer num log de desenvolvimento. */
export function maskEmail(email: string): string {
  return email.replace(/^(.{1,2}).*(@.+)$/, '$1***$2');
}

/** Forma única de gravar e buscar um e-mail: sem espaços nas pontas e em minúsculas. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
