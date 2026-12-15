import { colord, extend } from 'colord';
import a11yPlugin from 'colord/plugins/a11y';
import { describe, expect, test } from 'vitest';
import { readSource } from '@/test/css-rules';
import { loadColorTokens, type ThemeMode } from '@/test/design-tokens';
import { getChartBarColors, getChartColor, getChartColorIndexes } from './colors';
import { CHART_COLORS, THEME_COLORS } from './constants';

extend([a11yPlugin]);

const tokens = loadColorTokens();
const MODES: ThemeMode[] = ['light', 'dark'];

// Laranja, amarelo e verde-água ficam abaixo de 3:1 no claro. Aprovado na L4.1 (UMR-84): todo
// gráfico com mais de uma série tem legenda, e as listas ao lado servem de tabela.
const LOW_CONTRAST: Record<ThemeMode, string[]> = {
  light: ['chart-2', 'chart-4', 'chart-5'],
  dark: [],
};

describe('CHART_COLORS', () => {
  test.each(MODES)('é a paleta chart-1 a chart-12 do tema %s, na ordem', mode => {
    const palette = Array.from({ length: 12 }, (_, i) => tokens[mode][`chart-${i + 1}`]);

    expect(CHART_COLORS[mode]).toEqual(palette);
  });

  test.each(MODES)('o accent do tema %s abre a paleta', mode => {
    expect(CHART_COLORS[mode][0]).toBe(tokens[mode].accent);
  });

  test.each(MODES)('contraste de 3:1 sobre o surface do tema %s, menos nas exceções', mode => {
    const below = CHART_COLORS[mode].flatMap((color, i) =>
      colord(color).contrast(tokens[mode].surface) < 3 ? [`chart-${i + 1}`] : [],
    );

    expect(below).toEqual(LOW_CONTRAST[mode]);
  });
});

describe('THEME_COLORS', () => {
  test.each(MODES)('usa os tokens do tema %s', mode => {
    expect(THEME_COLORS[mode]).toEqual({
      primary: tokens[mode].accent,
      text: tokens[mode]['fg-subtle'],
      line: tokens[mode].border,
      other: tokens[mode]['border-strong'],
    });
  });
});

describe('getChartColor', () => {
  test.each(MODES)('devolve a cor pelo lugar na paleta do tema %s', mode => {
    expect(Array.from({ length: 12 }, (_, i) => getChartColor(mode, i))).toEqual(
      CHART_COLORS[mode],
    );
  });

  test.each(MODES)('da 13ª série em diante é cinza no tema %s, sem repetir a paleta', mode => {
    for (const index of [12, 13, 24, 99]) {
      expect(getChartColor(mode, index)).toBe(THEME_COLORS[mode].other);
    }
  });
});

describe('getChartBarColors', () => {
  test('a barra usa a cor da série a 60%, com a borda a 70%', () => {
    const color = colord(CHART_COLORS.dark[1]);

    expect(getChartBarColors('dark', 1)).toEqual({
      backgroundColor: color.alpha(0.6).toRgbString(),
      borderColor: color.alpha(0.7).toRgbString(),
    });
  });

  test('o cinza fica opaco: a 60% ele some no fundo', () => {
    const { other } = THEME_COLORS.light;

    expect(getChartBarColors('light', 12)).toEqual({ backgroundColor: other, borderColor: other });
  });
});

describe('getChartColorIndexes', () => {
  const names = Array.from({ length: 15 }, (_, i) => `evento-${i}`);

  test('a cor segue o nome, e não a posição na tela', () => {
    expect(getChartColorIndexes([...names].reverse())).toEqual(getChartColorIndexes(names));
  });

  test('12 séries usam as 12 cores, sem repetir', () => {
    const indexes = Object.values(getChartColorIndexes(names.slice(0, 12)));

    expect(indexes.sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i));
  });

  test('as que sobram ficam fora da paleta', () => {
    const indexes = Object.values(getChartColorIndexes(names));

    expect(indexes).toHaveLength(15);
    expect(indexes.filter(index => index >= 12)).toHaveLength(3);
  });

  test('aceita um nome vazio e nenhuma série', () => {
    expect(getChartColorIndexes([''])).toHaveProperty(['']);
    expect(getChartColorIndexes([])).toEqual({});
  });
});

const WEBSITE = 'src/app/(main)/websites/[websiteId]';

test.each([
  'src/lib/colors.ts',
  'src/lib/avatar.ts',
  'src/components/charts/ChartTooltip.tsx',
  'src/components/charts/ChartTooltip.module.css',
  'src/components/charts/DistributionBarChart.tsx',
  'src/components/charts/PieChart.tsx',
  'src/components/charts/PieChart.module.css',
  'src/components/metrics/WeeklyTraffic.tsx',
  'src/components/metrics/WeeklyTraffic.module.css',
  'src/app/(main)/websites/WebsiteSparkline.tsx',
  'src/app/(main)/websites/WebsiteSparkline.module.css',
  'src/components/metrics/EventsChart.tsx',
  'src/components/property-data/PropertyChart.tsx',
  'src/components/property-data/PropertyDateChart.tsx',
  `${WEBSITE}/session-data/SessionPropertyChart.tsx`,
  `${WEBSITE}/events/BoardEventProperties.tsx`,
  `${WEBSITE}/errors/ErrorShared.tsx`,
  `${WEBSITE}/(reports)/utm/UTM.tsx`,
  `${WEBSITE}/(reports)/utm/BoardUTM.tsx`,
  `${WEBSITE}/(reports)/funnels/FunnelChart.tsx`,
  `${WEBSITE}/(reports)/performance/Performance.tsx`,
  `${WEBSITE}/(reports)/revenue/RevenueChart.tsx`,
])('nenhuma cor solta em %s', path => {
  const source = readSource(path);

  expect(source).not.toBe('');
  expect(source).not.toMatch(
    /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/i,
  );
});
