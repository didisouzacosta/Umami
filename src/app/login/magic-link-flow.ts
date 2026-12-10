// Lógica das telas do Magic Link (UMI-4.5), sem React, para os testes unitários.

/** Onde o partial token do 2FA espera pelo `/login/two-factor`, que o apaga ao ler. */
export const PARTIAL_TOKEN_KEY = 'umami.partial-token';

/** Corpo do `POST /api/auth/magic-link`: o e-mail digitado e o idioma da tela (texto do e-mail). */
export function buildMagicLinkRequest(email: string, locale: string) {
  return locale ? { email: email.trim(), locale } : { email: email.trim() };
}

interface UrlWindow {
  location: { search: string; pathname: string };
  history: { state: unknown; replaceState: (state: unknown, unused: string, url: string) => void };
}

/**
 * Lê o token da URL e tira a consulta e o fragmento dela na hora, para o token não ficar no
 * histórico, nos favoritos nem em capturas de tela. O token só é gasto depois, no POST.
 */
export function takeTokenFromUrl(win: UrlWindow): string | null {
  const params = new URLSearchParams(win.location.search);

  if (!params.has('token')) {
    return null;
  }

  win.history.replaceState(win.history.state, '', win.location.pathname);

  return params.get('token') || null;
}

export type SignInResult =
  | { kind: 'two-factor'; partialToken: string }
  | { kind: 'session'; token: string; user: any };

/** Resposta 200 do `POST /api/auth/magic-link/verify`. */
export function readVerifyResponse(data: any): SignInResult {
  if (data?.requiresTwoFactor && data.partialToken) {
    return { kind: 'two-factor', partialToken: data.partialToken };
  }

  if (data?.token && data.user) {
    return { kind: 'session', token: data.token, user: data.user };
  }

  throw new Error('Unexpected sign-in response');
}

interface SignInDeps {
  push: (url: string) => void;
  setAuthToken: (token: string) => void;
  setUser: (user: any) => void;
  consumeReturnUrl: () => string | null;
  storage: Pick<Storage, 'setItem'>;
}

/** Segue para o 2FA ou abre a sessão, como o antigo login por senha fazia. */
export function completeSignIn(result: SignInResult, deps: SignInDeps) {
  if (result.kind === 'two-factor') {
    deps.storage.setItem(PARTIAL_TOKEN_KEY, result.partialToken);
    deps.push('/login/two-factor');
    return;
  }

  deps.setAuthToken(result.token);
  deps.setUser(result.user);
  deps.push(deps.consumeReturnUrl() ?? '/');
}

export type MagicLinkStatus = 'loading' | 'ready' | 'sending' | 'invalid' | 'error';

export interface MagicLinkState {
  status: MagicLinkStatus;
  token: string | null;
}

export type MagicLinkAction =
  | { type: 'token'; token: string | null }
  | { type: 'submit' }
  | { type: 'failure'; error: unknown };

export const initialMagicLinkState: MagicLinkState = { status: 'loading', token: null };

// 400 (token malformado) e 401 (`magic-link-invalid`: inválido, expirado ou usado) não têm conserto.
function isRejectedToken(error: unknown) {
  const status = (error as { status?: number } | null)?.status;

  return status === 400 || status === 401;
}

export function magicLinkReducer(state: MagicLinkState, action: MagicLinkAction): MagicLinkState {
  switch (action.type) {
    case 'token':
      if (state.status !== 'loading') {
        return state;
      }
      return action.token
        ? { status: 'ready', token: action.token }
        : { status: 'invalid', token: null };
    case 'submit':
      if ((state.status !== 'ready' && state.status !== 'error') || !state.token) {
        return state;
      }
      return { status: 'sending', token: state.token };
    case 'failure':
      return isRejectedToken(action.error)
        ? { status: 'invalid', token: null }
        : { status: 'error', token: state.token };
    default:
      return state;
  }
}
