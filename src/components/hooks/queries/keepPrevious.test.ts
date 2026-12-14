// Quem guarda o dado anterior, e de que assunto (E0.6.4): trocar período ou filtro mantém os
// números; trocar de site, link ou pixel nunca mostra os do anterior.
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useEventStatsQuery } from './useEventStatsQuery';
import { useGoogleAdsQuery } from './useGoogleAdsQuery';
import { usePerformanceChartQuery } from './usePerformanceChartQuery';
import { usePerformanceMetricsQuery } from './usePerformanceMetricsQuery';
import { usePerformanceStatsQuery } from './usePerformanceStatsQuery';
import { useRevenueChartQuery } from './useRevenueChartQuery';
import { useRevenueMetricsQuery } from './useRevenueMetricsQuery';
import { useRevenueStatsQuery } from './useRevenueStatsQuery';
import { useSearchConsoleQuery } from './useSearchConsoleQuery';
import { useWebsiteAnnotationsQuery } from './useWebsiteAnnotationsQuery';
import { useWebsiteCohortQuery } from './useWebsiteCohortQuery';
import { useWebsiteCohortsQuery } from './useWebsiteCohortsQuery';
import { useWebsiteExpandedMetricsQuery } from './useWebsiteExpandedMetricsQuery';
import { useWebsiteMetricsQuery } from './useWebsiteMetricsQuery';
import { useWebsitePageviewsQuery } from './useWebsitePageviewsQuery';
import { useWebsiteQuery } from './useWebsiteQuery';
import { useWebsiteSegmentQuery } from './useWebsiteSegmentQuery';
import { useWebsiteSegmentsQuery } from './useWebsiteSegmentsQuery';
import { useWebsiteSessionStatsQuery } from './useWebsiteSessionStatsQuery';
import { useWebsiteStatsQuery } from './useWebsiteStatsQuery';

const mocks = vi.hoisted(() => ({
  query: vi.fn((options: any) => options),
  period: { startAt: 1000, endAt: 2000, timezone: 'UTC', unit: 'day' },
  filters: {} as Record<string, string>,
}));
vi.mock('@tanstack/react-query', async original => ({
  ...(await original<object>()),
  useQuery: mocks.query,
}));
vi.mock('../useApi', () => ({ useApi: () => ({ get: vi.fn(), useQuery: mocks.query }) }));
vi.mock('../useDateParameters', () => ({ useDateParameters: () => mocks.period }));
vi.mock('../useFilterParameters', () => ({ useFilterParameters: () => mocks.filters }));
vi.mock('../useModified', () => ({ useModified: () => ({ modified: 1 }) }));
vi.mock('../useNavigation', () => ({ useNavigation: () => ({ query: {} }) }));
vi.mock('../useTimezone', () => ({ useTimezone: () => ({ toUtc: (date: Date) => date }) }));

const DATA = { data: 'anterior' };
const NOW = new Date('2026-12-14T00:00:00Z');
const MONTH = { startDate: NOW, endDate: NOW };
const ADS = { websiteId: 'a', dimension: 'ad_group', ...MONTH } as const;

beforeEach(() => {
  mocks.period = { startAt: 1000, endAt: 2000, timezone: 'UTC', unit: 'day' };
  mocks.filters = {};
});

const run = (hook: () => unknown) => {
  renderHook(hook);
  return mocks.query.mock.lastCall[0];
};

/** O que aparece enquanto `next` busca, com os dados de `previous` na tela. */
const shown = (previous: () => unknown, next: () => unknown, change = () => {}) => {
  const { queryKey } = run(previous);
  change();
  const { placeholderData } = run(next);
  return typeof placeholderData === 'function'
    ? placeholderData(DATA, { queryKey })
    : placeholderData;
};

const changePeriod = () => {
  mocks.period = { ...mocks.period, startAt: 5000, endAt: 6000 };
};
const changeFilter = () => {
  mocks.filters = { browser: 'eq.Chrome' };
};

const METRICS: [string, (websiteId: string) => unknown][] = [
  ['useWebsiteStatsQuery', id => useWebsiteStatsQuery({ websiteId: id })],
  ['useWebsiteMetricsQuery', id => useWebsiteMetricsQuery(id, { type: 'path' })],
  ['useWebsiteExpandedMetricsQuery', id => useWebsiteExpandedMetricsQuery(id, { type: 'path' })],
  ['useEventStatsQuery', id => useEventStatsQuery({ websiteId: id })],
  ['useWebsiteSessionStatsQuery', id => useWebsiteSessionStatsQuery(id)],
  ['useRevenueStatsQuery', id => useRevenueStatsQuery({ websiteId: id, currency: 'BRL' })],
  [
    'useRevenueMetricsQuery',
    id => useRevenueMetricsQuery(id, { type: 'country', currency: 'BRL' }),
  ],
  ['usePerformanceStatsQuery', id => usePerformanceStatsQuery({ websiteId: id })],
  [
    'usePerformanceMetricsQuery',
    id => usePerformanceMetricsQuery({ websiteId: id, metric: 'lcp', type: 'path' }),
  ],
];

const OTHERS: [string, (websiteId: string) => unknown][] = [
  ['usePerformanceChartQuery', id => usePerformanceChartQuery({ websiteId: id, metric: 'lcp' })],
  [
    'useSearchConsoleQuery',
    id => useSearchConsoleQuery({ websiteId: id, dimension: 'page', ...MONTH }),
  ],
  ['useGoogleAdsQuery', id => useGoogleAdsQuery({ websiteId: id, dimension: 'date', ...MONTH })],
  ['useWebsiteSegmentsQuery', id => useWebsiteSegmentsQuery(id, { type: 'segment' })],
  ['useWebsiteCohortsQuery', id => useWebsiteCohortsQuery(id, { type: 'cohort' })],
  ['useWebsiteSegmentQuery', id => useWebsiteSegmentQuery(id, 's')],
  ['useWebsiteCohortQuery', id => useWebsiteCohortQuery(id, 'c')],
  ['useWebsiteAnnotationsQuery', id => useWebsiteAnnotationsQuery(id)],
  ['useWebsiteQuery', id => useWebsiteQuery(id)],
];

describe('métricas e listas', () => {
  it.each(METRICS)('%s mantém os números ao trocar período ou filtro', (_, hook) => {
    const use = () => hook('a');
    expect(shown(use, use, changePeriod)).toBe(DATA);
    expect(shown(use, use, changeFilter)).toBe(DATA);
  });
});

describe('outro site, link ou pixel', () => {
  it.each([...METRICS, ...OTHERS])('%s não mostra os dados do anterior', (_, hook) => {
    expect(
      shown(
        () => hook('a'),
        () => hook('a'),
      ),
    ).toBe(DATA);
    expect(
      shown(
        () => hook('a'),
        () => hook('b'),
      ),
    ).toBeUndefined();
  });
});

describe('outro assunto no mesmo site', () => {
  it.each([
    [
      'outra lista',
      () => useWebsiteMetricsQuery('a', { type: 'path' }),
      () => useWebsiteMetricsQuery('a', { type: 'title' }),
    ],
    [
      'outra lista expandida',
      () => useWebsiteExpandedMetricsQuery('a', { type: 'path' }),
      () => useWebsiteExpandedMetricsQuery('a', { type: 'title' }),
    ],
    [
      'outra moeda',
      () => useRevenueStatsQuery({ websiteId: 'a', currency: 'BRL' }),
      () => useRevenueStatsQuery({ websiteId: 'a', currency: 'USD' }),
    ],
    [
      'outra moeda na lista',
      () => useRevenueMetricsQuery('a', { type: 'country', currency: 'BRL' }),
      () => useRevenueMetricsQuery('a', { type: 'country', currency: 'USD' }),
    ],
    [
      'outro segmento',
      () => useWebsiteSegmentQuery('a', 's1'),
      () => useWebsiteSegmentQuery('a', 's2'),
    ],
    [
      'outra coorte',
      () => useWebsiteCohortQuery('a', 'c1'),
      () => useWebsiteCohortQuery('a', 'c2'),
    ],
    [
      'outra campanha do Google Ads',
      () => useGoogleAdsQuery({ ...ADS, campaignId: '1' }),
      () => useGoogleAdsQuery({ ...ADS, campaignId: '2' }),
    ],
    [
      'outro grupo do Google Ads',
      () => useGoogleAdsQuery({ ...ADS, adGroupId: '1' }),
      () => useGoogleAdsQuery({ ...ADS, adGroupId: '2' }),
    ],
  ])('%s não mostra o anterior', (_, previous, next) => {
    expect(shown(previous, next)).toBeUndefined();
  });
});

describe('gráficos', () => {
  it.each([
    ['Performance', () => usePerformanceChartQuery({ websiteId: 'a', metric: 'lcp' })],
    ['Receita', () => useRevenueChartQuery('a', 'BRL')],
    ['Visão geral', () => useWebsitePageviewsQuery({ websiteId: 'a' })],
  ])('%s: trocar período ou filtro mostra o skeleton', (_, chart) => {
    expect(shown(chart, chart, changePeriod)).toBeUndefined();
    expect(shown(chart, chart, changeFilter)).toBeUndefined();
    // Tirar o filtro também.
    mocks.filters = { browser: 'eq.Chrome' };
    const clearFilter = () => {
      mocks.filters = {};
    };
    expect(shown(chart, chart, clearFilter)).toBeUndefined();
  });

  it('trocar a métrica da Performance mantém o gráfico anterior', () => {
    expect(
      shown(
        () => usePerformanceChartQuery({ websiteId: 'a', metric: 'lcp' }),
        () => usePerformanceChartQuery({ websiteId: 'a', metric: 'cls' }),
      ),
    ).toBe(DATA);
  });
});
