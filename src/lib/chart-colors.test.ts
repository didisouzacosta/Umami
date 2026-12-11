import { colord, extend } from 'colord';
import a11yPlugin from 'colord/plugins/a11y';
import { describe, expect, test } from 'vitest';
import { loadColorTokens, type ThemeMode } from '@/test/design-tokens';
import { CHART_COLORS, THEME_COLORS } from './constants';

extend([a11yPlugin]);

const tokens = loadColorTokens();
const MODES: ThemeMode[] = ['light', 'dark'];

describe('CHART_COLORS', () => {
  test('é a paleta chart-1 a chart-12 do design system, na ordem', () => {
    const palette = Array.from({ length: 12 }, (_, i) => tokens.light[`chart-${i + 1}`]);

    expect(CHART_COLORS).toEqual(palette);
  });

  test('a paleta é a mesma nos dois temas', () => {
    for (let i = 1; i <= 12; i++) {
      expect(tokens.dark[`chart-${i}`]).toBe(tokens.light[`chart-${i}`]);
    }
  });

  test.each(MODES)('cada cor tem contraste de 3:1 ou mais sobre o surface do tema %s', mode => {
    const surface = tokens[mode].surface;

    for (const color of CHART_COLORS) {
      expect(colord(color).contrast(surface), `${color} sobre ${surface}`).toBeGreaterThanOrEqual(
        3,
      );
    }
  });
});

describe('THEME_COLORS', () => {
  test.each(MODES)('usa os tokens do tema %s', mode => {
    expect(THEME_COLORS[mode]).toEqual({
      primary: tokens[mode].accent,
      text: tokens[mode]['fg-subtle'],
      line: tokens[mode].border,
      fill: tokens[mode].canvas,
    });
  });
});
