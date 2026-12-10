// Endereço público do painel, de onde sai o link do e-mail. Vem sempre de APP_URL e nunca do host
// do pedido (um Host forjado mandaria o token para outro site). Em produção ela é obrigatória.

/** Caminho da página que recebe o link; o token só é gasto quando ela confirma (POST). */
export const MAGIC_LINK_PATH = '/login/magic-link';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function resolveAppUrl(
  vars: Record<string, string | undefined>,
  production: boolean,
): URL | null {
  const value = vars.APP_URL?.trim();

  if (!value) {
    // Fora de produção, o servidor local do `pnpm dev`.
    return production ? null : new URL(`http://localhost:${vars.PORT?.trim() || '3000'}`);
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const secure =
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && (!production || LOCAL_HOSTS.has(url.hostname)));

  if (!secure || url.username || url.password || url.search || url.hash) {
    return null;
  }

  url.pathname = url.pathname.replace(/\/+$/, '') || '/';

  return url;
}

export function buildMagicLinkUrl(appUrl: URL, token: string): string {
  const base = appUrl.pathname === '/' ? '' : appUrl.pathname;
  const link = new URL(`${base}${MAGIC_LINK_PATH}`, appUrl.origin);

  link.searchParams.set('token', token);

  return link.href;
}
