// Filtro do destino do /sso (E2.3.1). Só aceita caminho da mesma origem.
// O navegador trata `\` como `/` e descarta tab, quebra de linha e espaços nas
// pontas da URL, então `/\evil.com` e `/<tab>/evil.com` viram `//evil.com`
// (outro host). Por isso, além de `//` e `:`, recusa `\` e todo caractere de
// controle ou espaço (U+0000–U+0020 e U+007F), confere a origem resolvida e
// recusa o caminho que, normalizado, começa com `//` (ex.: `/..//evil.com`).
// biome-ignore lint/suspicious/noControlCharactersInRegex: recusar caracteres de controle é o objetivo.
const UNSAFE_CHARS = /[\\:\u0000-\u0020\u007f]/;

export function isSafeRedirectUrl(url: string | null | undefined, origin: string): boolean {
  if (!url?.startsWith('/') || url.startsWith('//') || UNSAFE_CHARS.test(url)) {
    return false;
  }

  try {
    const base = new URL(origin);
    const resolved = new URL(url, base);
    return resolved.origin === base.origin && !resolved.pathname.startsWith('//');
  } catch {
    return false;
  }
}
