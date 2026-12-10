import { expect, test } from 'vitest';
import { rateLimitKind } from './rate-limit';

test.each([
  '/api/auth/login',
  '/api/2fa/verify',
  '/api/auth/magic-link',
  '/api/auth/magic-link/verify',
])('POST %s shares the sign-in limit', pathname => {
  expect(rateLimitKind('POST', pathname)).toBe('login');
});

test.each(['/api/send', '/api/batch'])('POST %s uses the collection limit', pathname => {
  expect(rateLimitKind('POST', pathname)).toBe('collect');
});

test.each([
  ['GET', '/api/auth/magic-link'],
  ['OPTIONS', '/api/auth/magic-link/verify'],
  ['GET', '/api/send'],
  ['POST', '/api/auth/verify'],
  ['POST', '/api/auth/magic-link/'],
  ['POST', '/api/websites'],
])('%s %s is not rate limited here', (method, pathname) => {
  expect(rateLimitKind(method, pathname)).toBeNull();
});
