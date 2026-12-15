import { describe, expect, it } from 'vitest';
import { groupSecret } from './display';

// E1.3.1: o segredo aparece em grupos de 4, como na L5.3; o botão de copiar copia o valor puro.
describe('groupSecret', () => {
  it('separa o segredo em grupos de 4', () => {
    expect(groupSecret('JBSWY3DPEHPK3PXP')).toBe('JBSW Y3DP EHPK 3PXP');
  });

  it('o último grupo pode ser menor', () => {
    expect(groupSecret('ABCDEFGHIJ')).toBe('ABCD EFGH IJ');
  });

  it('sem segredo, nada', () => {
    expect(groupSecret(null)).toBe('');
    expect(groupSecret('')).toBe('');
  });
});
