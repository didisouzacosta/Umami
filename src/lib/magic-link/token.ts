// O token do Magic Link: 32 bytes aleatórios em base64url. Só o SHA-256 dele vai para o banco;
// o token em si existe apenas no link enviado por e-mail.
import { createHash, randomBytes } from 'node:crypto';

const TOKEN_BYTES = 32;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function generateToken(): string {
  return randomBytes(TOKEN_BYTES).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Só o formato que `generateToken` produz: o resto nem chega ao banco. */
export function isTokenFormat(token: unknown): token is string {
  return typeof token === 'string' && TOKEN_PATTERN.test(token);
}
