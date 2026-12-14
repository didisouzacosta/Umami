// A intensidade do país no mapa de pontos (E0.6.9), conforme a L4.3.
import { describe, expect, test } from 'vitest';
import { getMapOpacity } from './colors';

describe('getMapOpacity', () => {
  test('sem visitantes não tem accent', () => {
    expect(getMapOpacity(0, 100)).toBe(0);
    expect(getMapOpacity(undefined, 100)).toBe(0);
  });

  test('o país com mais visitantes fica em 100%', () => {
    expect(getMapOpacity(4812, 4812)).toBe(1);
  });

  test('qualquer visitante fica em 15% ou mais', () => {
    expect(getMapOpacity(1, 1_000_000)).toBeCloseTo(0.15, 2);
    expect(getMapOpacity(1, 1_000_000)).toBeGreaterThanOrEqual(0.15);
  });

  test('a escala segue a raiz da fatia', () => {
    expect(getMapOpacity(25, 100)).toBeCloseTo(0.15 + 0.85 * 0.5);
  });

  test('mais visitantes dão cor mais intensa', () => {
    const steps = Array.from({ length: 20 }, (_, i) => getMapOpacity(i * 5 + 5, 100));

    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(new Set(steps).size).toBe(steps.length);
  });

  test('valor inválido não quebra o mapa', () => {
    for (const [value, max] of [
      [Number.NaN, 100],
      [-5, 100],
      [5, 0],
    ]) {
      expect(getMapOpacity(value, max)).toBe(0);
    }
    expect(getMapOpacity(150, 100)).toBe(1);
  });
});
