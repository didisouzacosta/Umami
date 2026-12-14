// Gráfico principal (E0.6.2), conferido contra a L4.1.
import { colord } from 'colord';
import { describe, expect, test } from 'vitest';
import { parseCssRules, readSource } from '@/test/css-rules';
import { loadColorTokens, type ThemeMode } from '@/test/design-tokens';
import {
  getAnimationOptions,
  getCompareStyle,
  getLegendMarker,
  getUnitConfig,
  getValueTickLimit,
  hasChartValues,
  isSeriesHidden,
} from './charts';
import { getThemeColors } from './colors';

const tokens = loadColorTokens();
const MODES: ThemeMode[] = ['light', 'dark'];

describe('getUnitConfig', () => {
  test.each([
    ['0week', ['hour', 'day'], 'day'],
    ['7day', ['hour', 'day'], 'day'],
    ['0month', ['hour', 'day'], 'day'],
    ['30day', ['hour', 'day'], 'day'],
    ['90day', ['day', 'month'], 'day'],
    ['6month', ['day', 'month'], 'month'],
  ])('%s mostra %j, da menor para a maior, e começa em %s', (range, units, defaultUnit) => {
    expect(getUnitConfig(range)).toEqual({ units, defaultUnit });
  });

  test.each(['24hour', '0day', 'all', 'range:1:2', 'constructor', undefined])(
    '%s não tem escolha de unidade',
    range => {
      expect(getUnitConfig(range)).toBeNull();
    },
  );
});

describe('cores das séries', () => {
  test.each(MODES)('visitantes em accent cheio e visualizações a 40%% no tema %s', mode => {
    const accent = colord(tokens[mode].accent);
    const { views, visitors } = getThemeColors(mode).colors.chart;

    expect(visitors.backgroundColor).toBe(accent.toRgbString());
    expect(views.backgroundColor).toBe(accent.alpha(0.4).toRgbString());
    // O ponto do tooltip usa a borda da série.
    expect(visitors.borderColor).toBe(visitors.backgroundColor);
    expect(views.borderColor).toBe(views.backgroundColor);
  });

  test.each(MODES)('o período anterior fica na cor da série no tema %s', mode => {
    const accent = colord(tokens[mode].accent);

    expect(getThemeColors(mode).colors.chart.compare).toEqual({
      visitors: accent.toRgbString(),
      views: accent.alpha(0.5).toRgbString(),
    });
  });
});

describe('getCompareStyle', () => {
  test('curva suave, tracejada de 6/4 e 2 px, sem pontos', () => {
    expect(getCompareStyle('red')).toMatchObject({
      type: 'line',
      borderColor: 'red',
      backgroundColor: 'red',
      borderWidth: 2,
      borderDash: [6, 4],
      borderCapStyle: 'round',
      cubicInterpolationMode: 'monotone',
      pointRadius: 0,
      pointHoverRadius: 0,
    });
  });
});

describe('getAnimationOptions', () => {
  test('anima pelo tempo pedido', () => {
    expect(getAnimationOptions(300, false).animation).toMatchObject({ duration: 300 });
    expect(getAnimationOptions(0, false).animation).toMatchObject({ duration: 0 });
  });

  test('com movimento reduzido, nem a entrada nem o hover animam', () => {
    expect(getAnimationOptions(300, true)).toMatchObject({
      animation: { duration: 0 },
      transitions: { active: { animation: { duration: 0 } } },
    });
  });
});

describe('isSeriesHidden', () => {
  test('a série escondida pela legenda continua escondida', () => {
    expect(isSeriesHidden('Visitantes', new Set(['Visitantes']))).toBe(true);
    expect(isSeriesHidden('Visualizações', new Set(['Visitantes']))).toBe(false);
    expect(isSeriesHidden('Visitantes', undefined)).toBe(false);
  });

  test('com foco, só a série em foco aparece, a não ser que a legenda a esconda', () => {
    expect(isSeriesHidden('compra', new Set(), 'compra')).toBe(false);
    expect(isSeriesHidden('cadastro', new Set(), 'compra')).toBe(true);
    expect(isSeriesHidden('compra', new Set(['compra']), 'compra')).toBe(true);
  });
});

describe('getLegendMarker', () => {
  test('barra: um ponto na cor da série', () => {
    expect(getLegendMarker({ fillStyle: 'red', strokeStyle: 'blue' }, 'bar')).toEqual({
      color: 'red',
      dashed: false,
    });
  });

  test('linha: a cor do traço, porque a área pode ser transparente ou um gradiente', () => {
    expect(getLegendMarker({ fillStyle: {}, strokeStyle: 'blue', lineDash: [] }, 'line')).toEqual({
      color: 'blue',
      dashed: false,
    });
  });

  test('período anterior: o traço', () => {
    expect(
      getLegendMarker({ fillStyle: 'red', strokeStyle: 'red', lineDash: [6, 4] }, 'line'),
    ).toEqual({ color: 'red', dashed: true });
  });
});

describe('getValueTickLimit', () => {
  test.each([
    [400, 5],
    [352, 5],
    [300, 4],
    [232, 3],
    [100, 3],
  ])('%i px de altura têm até %i linhas', (height, limit) => {
    expect(getValueTickLimit(height)).toBe(limit);
  });
});

describe('hasChartValues', () => {
  test('só zeros ou nada é um gráfico vazio', () => {
    expect(hasChartValues([], undefined, null)).toBe(false);
    expect(hasChartValues([{ y: 0 }])).toBe(false);
    expect(hasChartValues([], [{ y: 3 }])).toBe(true);
  });

  test('a API pode mandar a contagem como texto', () => {
    expect(hasChartValues([{ y: '0' }])).toBe(false);
    expect(hasChartValues([{ y: '2' }])).toBe(true);
  });
});

describe('legenda e marcadores de nota', () => {
  const rules = [
    'src/components/metrics/Legend.module.css',
    'src/components/charts/Chart.module.css',
    'src/components/charts/ChartAnnotationMarkers.module.css',
  ].flatMap(path => parseCssRules(readSource(path)));
  const css = (selector: string) =>
    Object.assign({}, ...rules.filter(r => r.selector === selector).map(r => r.declarations));

  test('o item da legenda é um botão com recuo, hover e foco', () => {
    expect(css('.item')).toMatchObject({
      'padding-inline': 'calc(var(--spacing) * 2)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
    expect(css('.item:hover')['background-color']).toBe('var(--zen-interactive-bg)');
    expect(css('.item:focus-visible').outline).toBe('2px solid var(--zen-focus-ring)');
  });

  test('o cabeçalho quebra linha em vez de cortar', () => {
    expect(css('.header')['flex-wrap']).toBe('wrap');
  });

  test('o marcador fica no eixo, com o fundo do cartão e o anel em accent', () => {
    expect(css('.marker')).toMatchObject({
      border: '2px solid var(--ds-accent-text)',
      'background-color': 'var(--zen-surface)',
    });
  });

  test('a dica da nota segue o cartão do tooltip', () => {
    expect(css('.note')).toMatchObject({
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface-raised)',
      'box-shadow': 'var(--ds-shadow-overlay)',
    });
  });

  test.each([
    'src/lib/charts.ts',
    'src/components/charts/Chart.tsx',
    'src/components/charts/Chart.module.css',
    'src/components/charts/BarChart.tsx',
    'src/components/charts/ChartAnnotationMarkers.tsx',
    'src/components/charts/ChartAnnotationMarkers.module.css',
    'src/components/metrics/Legend.tsx',
    'src/components/metrics/Legend.module.css',
    'src/components/metrics/PageviewsChart.tsx',
  ])('nenhuma cor solta em %s', path => {
    const source = readSource(path);

    expect(source).not.toBe('');
    expect(source).not.toMatch(
      /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/i,
    );
  });
});
