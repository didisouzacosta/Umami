import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { ApiClient } from '../client';
import { runSql } from './db';

/**
 * Signing in without a password (UMI-4): the only way in is a Magic Link, and the harness
 * has no inbox. So the suite plants the token itself, the way the server stores it (only
 * the SHA-256 of 32 random bytes in base64url, in `magic_link_token`), and spends it on the
 * real `POST /api/auth/magic-link/verify`. The session comes from the same code path as a
 * user clicking the link, bound to the user's password fingerprint.
 *
 * API keys cannot replace sessions here: they are blocked on /api/users, /api/admin,
 * /api/2fa, /api/auth and /api/me/api-keys by design. The `apiKey` fixture is still created
 * from an admin session.
 */

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEFAULT_TTL_MS = 15 * 60 * 1000;

export interface PlantOptions {
  /** Milliseconds until the token expires; negative plants an already expired token. */
  expiresInMs?: number;
}

/** Plants a Magic Link token for `userId` and returns the raw token (as in the e-mailed link). */
export function plantMagicLinkToken(
  userId: string,
  { expiresInMs = DEFAULT_TTL_MS }: PlantOptions = {},
) {
  if (!UUID_PATTERN.test(userId)) {
    throw new Error(`Not a user id: ${userId}`);
  }

  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const seconds = Math.trunc(expiresInMs / 1000);

  runSql(
    'INSERT INTO magic_link_token (id, user_id, token_hash, expires_at) VALUES ' +
      `('${randomUUID()}', '${userId}', '${tokenHash}', now() + interval '${seconds} seconds')`,
  );

  return token;
}

/** Spends a planted token on the verify route; the raw response, for specs that inspect it. */
export function verifyMagicLink(api: ApiClient, token: string) {
  return api.post('/api/auth/magic-link/verify', { token });
}

/** Opens a full session for a user without 2FA and returns its bearer token. */
export async function signIn(api: ApiClient, userId: string) {
  const response = await verifyMagicLink(api, plantMagicLinkToken(userId));

  if (response.status !== 200 || !response.body?.token) {
    throw new Error(`Sign-in failed for ${userId} (${response.status}): ${response.text}`);
  }

  return response.body.token as string;
}
