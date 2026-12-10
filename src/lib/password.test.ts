import bcrypt from 'bcryptjs';
import { describe, expect, test } from 'vitest';
import { hashPassword, randomPasswordHash } from './password';

describe('hashPassword', () => {
  test('returns a bcrypt hash distinct from the plaintext', () => {
    const hash = hashPassword('correct horse');

    expect(hash).not.toBe('correct horse');
    expect(hash).toMatch(/^\$2[aby]\$/);
  });

  test('produces different hashes for the same password (random salt)', () => {
    expect(hashPassword('same')).not.toBe(hashPassword('same'));
  });

  test('produces a hash that matches only its own secret', () => {
    const hash = hashPassword('correct horse');

    expect(bcrypt.compareSync('correct horse', hash)).toBe(true);
    expect(bcrypt.compareSync('wrong horse', hash)).toBe(false);
  });
});

// UMI-4.6: ninguém entra por senha. A coluna `password` continua obrigatória e recebe o bcrypt
// de bytes aleatórios que ninguém conhece (como a migração 28). Trocar esse valor derruba
// todas as sessões, porque o JWT carrega a impressão dele (`pwd`).
describe('randomPasswordHash', () => {
  test('returns a bcrypt hash that fits the password column', () => {
    const hash = randomPasswordHash();

    expect(hash).toMatch(/^\$2[aby]\$10\$/);
    expect(hash).toHaveLength(60);
  });

  test('returns a different value on every call', () => {
    expect(randomPasswordHash()).not.toBe(randomPasswordHash());
  });

  test('is not the hash of an empty or trivial secret', () => {
    const hash = randomPasswordHash();

    for (const guess of ['', 'umami', 'password', 'undefined', 'null']) {
      expect(bcrypt.compareSync(guess, hash)).toBe(false);
    }
  });
});
