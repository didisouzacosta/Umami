// Which requests the Worker rate limits per IP, before Umami (see worker.ts).
//
// Sign-in: the magic link request and confirmation, the 2FA check and the old password login
// (now 410) share one limit.
// Collection: /api/send and /api/batch, with a generous limit (many mobile users share one IP).
const LOGIN_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/magic-link',
  '/api/auth/magic-link/verify',
  '/api/2fa/verify',
]);
const COLLECT_PATHS = new Set(['/api/send', '/api/batch']);

export type RateLimitKind = 'login' | 'collect';

export function rateLimitKind(method: string, pathname: string): RateLimitKind | null {
  if (method !== 'POST') {
    return null;
  }

  if (LOGIN_PATHS.has(pathname)) {
    return 'login';
  }

  return COLLECT_PATHS.has(pathname) ? 'collect' : null;
}
