import type { AnalyticsParameters } from '@/lib/analytics-query';
import { keepPreviousOf } from '@/lib/keep-previous';
import type { ReactQueryOptions } from '@/lib/types';
import type { PerformanceMetricsData } from '@/queries/sql/performance/getPerformanceMetrics';
import { useAnalyticsQuery } from './useAnalyticsQuery';

export function usePerformanceMetricsQuery(
  params: AnalyticsParameters & { metric: string } & {
    type: 'path' | 'title' | 'device' | 'browser';
  },
  options?: ReactQueryOptions<PerformanceMetricsData[]>,
) {
  // Keep the last metric's data on screen while a newly selected metric loads.
  return useAnalyticsQuery<PerformanceMetricsData[]>(
    'performance/metrics',
    params,
    options,
    ({ websiteId, type }) => keepPreviousOf({ websiteId, type }),
  );
}
