import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;
const RANDOM_SECRET_BYTES = 32;

export function hashPassword(password: string, rounds = SALT_ROUNDS) {
  return bcrypt.hashSync(password, rounds);
}

/**
 * UMI-4.6: ninguém entra por senha (só Magic Link). A coluna `password` continua
 * obrigatória e recebe o bcrypt de 32 bytes aleatórios que são descartados na hora,
 * como fez a migração 28. Gravar um valor novo derruba todas as sessões do usuário,
 * porque o JWT carrega a impressão dele (`pwd`).
 */
export function randomPasswordHash() {
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(RANDOM_SECRET_BYTES));
  const secret = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

  return hashPassword(secret);
}
