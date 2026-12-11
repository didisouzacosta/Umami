import { describe, expect, test } from 'vitest';
import {
  contrastRatio,
  loadColorTokens,
  relativeLuminance as luminance,
  type ThemeMode,
} from '@/test/design-tokens';
import { getMapFillColor, getThemeColors } from './colors';

const tokens = loadColorTokens();
const MODES: ThemeMode[] = ['light', 'dark'];

describe.each(MODES)('getMapFillColor no tema %s', mode => {
  const { map } = getThemeColors(mode).colors;
  const color = (percent: number) => getMapFillColor(map.fillColor, map.baseColor, percent);
  const noData = tokens[mode].canvas;
  const accent = tokens[mode].accent;

  test('o mapa usa o canvas para "sem dados" e o accent como cor de base', () => {
    expect(map.fillColor).toBe(noData);
    expect(map.baseColor).toBe(accent);
  });

  test('a menor intensidade com tráfego é visivelmente diferente de "sem dados"', () => {
    expect(contrastRatio(color(0), noData)).toBeGreaterThanOrEqual(1.25);
  });

  test('a menor intensidade fica do lado do accent', () => {
    if (mode === 'light') {
      expect(luminance(color(0))).toBeLessThan(luminance(noData));
    } else {
      expect(luminance(color(0))).toBeGreaterThan(luminance(noData));
    }
  });

  test('100% do tráfego dá o accent', () => {
    expect(color(100)).toBe(accent);
  });

  test('a escala é monotônica: mais tráfego dá cor mais intensa', () => {
    const steps = Array.from({ length: 21 }, (_, i) => luminance(color(i * 5)));

    for (let i = 1; i < steps.length; i++) {
      if (mode === 'light') {
        expect(steps[i]).toBeLessThan(steps[i - 1]);
      } else {
        expect(steps[i]).toBeGreaterThan(steps[i - 1]);
      }
    }
  });

  test('porcentagens fora de 0 a 100 ficam nas pontas da escala', () => {
    expect(color(-5)).toBe(color(0));
    expect(color(150)).toBe(color(100));
  });

  test('porcentagem inválida fica na ponta de baixo da escala', () => {
    expect(color(Number.NaN)).toBe(color(0));
  });
});
