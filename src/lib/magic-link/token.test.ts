import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { generateToken, hashToken, isTokenFormat } from './token';

describe('generateToken', () => {
  test('gera 32 bytes aleatórios em base64url (43 caracteres, sem preenchimento)', () => {
    const token = generateToken();

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(token, 'base64url')).toHaveLength(32);
  });

  test('nunca repete o token', () => {
    const tokens = new Set(Array.from({ length: 50 }, generateToken));

    expect(tokens.size).toBe(50);
  });
});

describe('hashToken', () => {
  test('é o SHA-256 do token em hex (64 caracteres), o único valor que vai para o banco', () => {
    const token = generateToken();

    expect(hashToken(token)).toBe(createHash('sha256').update(token).digest('hex'));
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('isTokenFormat', () => {
  test('aceita só o formato que generateToken produz', () => {
    expect(isTokenFormat(generateToken())).toBe(true);

    for (const bad of [
      '',
      'curto',
      `${generateToken()}a`,
      `${generateToken().slice(1)}=`,
      '../'.repeat(15),
    ]) {
      expect(isTokenFormat(bad)).toBe(false);
    }
  });

  test('recusa o que não é texto', () => {
    expect(isTokenFormat(undefined)).toBe(false);
    expect(isTokenFormat(42)).toBe(false);
  });
});
