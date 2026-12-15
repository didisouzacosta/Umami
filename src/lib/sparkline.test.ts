import { describe, expect, test } from 'vitest';
import { getSparkline } from './sparkline';

describe('getSparkline', () => {
  test('vai de ponta a ponta dos 88 px, com 2 px de folga em cima e embaixo', () => {
    expect(getSparkline([0, 5, 10]).line).toBe('0,22 44,12 88,2');
  });

  test('a área fecha no pé do desenho', () => {
    expect(getSparkline([0, 5, 10]).area).toBe('0,24 0,22 44,12 88,2 88,24');
  });

  test('a escala começa no zero, e não no menor valor', () => {
    expect(getSparkline([5, 10]).line).toBe('0,12 88,2');
  });

  test('sem visitas, a linha fica reta no pé', () => {
    expect(getSparkline([0, 0]).line).toBe('0,22 88,22');
  });

  test('um valor só é uma linha reta', () => {
    expect(getSparkline([4]).line).toBe('0,2 88,2');
  });

  test('sem valores, não desenha', () => {
    expect(getSparkline([])).toBeNull();
    expect(getSparkline(undefined)).toBeNull();
  });
});
