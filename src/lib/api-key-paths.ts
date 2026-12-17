// Routes that manage account credentials or admin state must not be
// reachable with an API key. Matched as path prefixes.
// Keep this module dependency-free: the Connections > API page reads the list in the browser.
export const API_KEY_BLOCKED_PATHS = [
  '/api/me/sessions',
  '/api/me/api-keys',
  '/api/2fa',
  '/api/auth',
  '/api/users',
  '/api/admin',
];
