// O código do erro que a tela mostra (E1.4.1): só o `digest` do Next, nunca a mensagem.
import { describe, expect, it } from 'vitest';
import { getErrorDigest } from './error-digest';

describe('getErrorDigest', () => {
  it('devolve o digest de um erro do servidor', () => {
    const error = Object.assign(new Error('P2010: connection pool exhausted at db:5432'), {
      digest: '1234567890',
    });

    expect(getErrorDigest(error)).toBe('1234567890');
  });

  it('nunca devolve a mensagem, mesmo sem digest', () => {
    expect(getErrorDigest(new Error('P2010: connection pool exhausted'))).toBeUndefined();
  });

  it('ignora o que não é erro', () => {
    expect(getErrorDigest('falhou')).toBeUndefined();
    expect(getErrorDigest(undefined)).toBeUndefined();
    expect(getErrorDigest({ digest: '1234567890' })).toBeUndefined();
  });

  it('só aceita um código curto, sem espaço: nada que pareça mensagem', () => {
    const withDigest = (digest: unknown) => Object.assign(new Error('x'), { digest });

    expect(getErrorDigest(withDigest(42))).toBeUndefined();
    expect(getErrorDigest(withDigest(''))).toBeUndefined();
    expect(getErrorDigest(withDigest('connection refused at db:5432'))).toBeUndefined();
    expect(getErrorDigest(withDigest('a'.repeat(65)))).toBeUndefined();
    expect(getErrorDigest(withDigest('NEXT_NOT_FOUND-4f2a9c1e'))).toBe('NEXT_NOT_FOUND-4f2a9c1e');
  });
});
