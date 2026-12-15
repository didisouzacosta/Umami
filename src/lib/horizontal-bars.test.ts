import { describe, expect, test } from 'vitest';
import { fitLabel, getHorizontalBarsHeight } from './horizontal-bars';

describe('getHorizontalBarsHeight', () => {
  test('16 px de barra e 8 de vão por linha, mais o eixo', () => {
    expect(getHorizontalBarsHeight(5)).toBe(5 * 24 + 24);
    expect(getHorizontalBarsHeight(1)).toBe(24 + 24);
  });
});

describe('fitLabel', () => {
  const measure = (text: string) => text.length * 10;

  test('o que cabe fica inteiro', () => {
    expect(fitLabel('Chrome', 60, measure)).toBe('Chrome');
  });

  test('o que não cabe termina em reticências, dentro da largura', () => {
    expect(fitLabel('Samsung Internet', 80, measure)).toBe('Samsung…');
    expect(measure(fitLabel('Samsung Internet', 80, measure))).toBeLessThanOrEqual(80);
  });

  test('sem espaço, sobra a reticência; e aceita rótulo vazio', () => {
    expect(fitLabel('Chrome', 5, measure)).toBe('…');
    expect(fitLabel('', 5, measure)).toBe('');
  });

  test('não parte um emoji ao meio', () => {
    expect(fitLabel('🎉🎉🎉', 50, (text: string) => [...text].length * 20)).toBe('🎉…');
  });
});
