import { describe, expect, test } from 'vitest';
import { normalizeEmail } from './address';

describe('normalizeEmail', () => {
  test('grava o e-mail em minúsculas e sem espaços nas pontas', () => {
    expect(normalizeEmail('  Pessoa.Nome@Exemplo.COM ')).toBe('pessoa.nome@exemplo.com');
  });

  test('mantém um e-mail já normalizado', () => {
    expect(normalizeEmail('pessoa@exemplo.com')).toBe('pessoa@exemplo.com');
  });

  test('devolve vazio para entrada só com espaços', () => {
    expect(normalizeEmail('   ')).toBe('');
  });
});
