import { describe, expect, it } from 'vitest';
import { contrastRatio, readColorTokens, rgbaToHex } from './design-tokens';

describe('rgbaToHex', () => {
  it('converte RGBA de 0 a 1 em hex de seis dígitos quando a cor é opaca', () => {
    expect(
      rgbaToHex({ r: 0.9647058844566345, g: 0.9686274528503418, b: 0.9764705896377563, a: 1 }),
    ).toBe('#f6f7f9');
  });

  it('acrescenta o canal alfa quando a cor tem transparência', () => {
    expect(
      rgbaToHex({ r: 0.0117647061124444, g: 0.0196078438, b: 0.0392156877, a: 0.45098039 }),
    ).toBe('#03050a73');
  });
});

describe('readColorTokens', () => {
  it('lê as cores do tokens.json nos modos Claro e Escuro', () => {
    const tokens = readColorTokens();

    expect(tokens.canvas).toEqual({ light: '#f6f7f9', dark: '#0b0d12' });
    expect(tokens.accent).toEqual({ light: '#5b4ce6', dark: '#6a59ee' });
    expect(Object.keys(tokens)).toHaveLength(37);
  });
});

describe('contrastRatio', () => {
  it('dá 21:1 entre preto e branco e 1:1 entre cores iguais', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contrastRatio('#5b4ce6', '#5b4ce6')).toBeCloseTo(1, 5);
  });

  it('segue a fórmula da WCAG 2 para cores intermediárias', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });
});
