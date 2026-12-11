import { describe, expect, test } from 'vitest';
import { contrastRatio, loadColorTokens, parseTokens, rgbaToHex } from './design-tokens';

describe('rgbaToHex', () => {
  test('converte canais de 0 a 1 para hex', () => {
    expect(rgbaToHex({ r: 1, g: 1, b: 1, a: 1 })).toBe('#ffffff');
    expect(rgbaToHex({ r: 0.4156862745, g: 0.3490196078, b: 0.9333333333, a: 1 })).toBe('#6a59ee');
  });

  test('inclui o alfa só quando a cor é translúcida', () => {
    expect(rgbaToHex({ r: 0, g: 0, b: 0, a: 0.5 })).toBe('#00000080');
    expect(rgbaToHex({ r: 0, g: 0, b: 0, a: 0.99999 })).toBe('#000000');
  });
});

describe('parseTokens', () => {
  test('separa os valores pelos modos Claro e Escuro', () => {
    const file = {
      meta: {
        variableCollections: {
          outra: { name: 'Espaçamento', modes: [{ modeId: 'x1', name: 'Padrão' }] },
          c: {
            name: 'Umami · Cores',
            modes: [
              { modeId: 'm2', name: 'Escuro' },
              { modeId: 'm1', name: 'Claro' },
            ],
          },
        },
        variables: {
          fora: {
            name: 'outra-cor',
            resolvedType: 'COLOR',
            variableCollectionId: 'outra',
            valuesByMode: { x1: { r: 1, g: 0, b: 0, a: 1 } },
          },
          v: {
            name: 'surface',
            resolvedType: 'COLOR',
            variableCollectionId: 'c',
            valuesByMode: { m1: { r: 1, g: 1, b: 1, a: 1 }, m2: { r: 0, g: 0, b: 0, a: 1 } },
          },
        },
      },
    };

    expect(parseTokens(file)).toEqual({
      light: { surface: '#ffffff' },
      dark: { surface: '#000000' },
    });
  });
});

describe('loadColorTokens', () => {
  test('lê o design/tokens.json com a paleta dos gráficos', () => {
    const tokens = loadColorTokens();

    expect(tokens.light['chart-1']).toMatch(/^#[0-9a-f]{6}$/);
    expect(tokens.dark.surface).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('contrastRatio', () => {
  test('dá 21:1 entre preto e branco e 1:1 entre cores iguais', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contrastRatio('#5b4ce6', '#5b4ce6')).toBeCloseTo(1, 5);
  });

  test('segue a fórmula da WCAG 2 para cores intermediárias', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });
});
