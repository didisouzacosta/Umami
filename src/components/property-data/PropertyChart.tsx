'use client';
import { Column, Grid, useTheme } from '@umami/react-zen';
import { useCallback, useMemo } from 'react';
import { BarChart } from '@/components/charts/BarChart';
import { PieChart } from '@/components/charts/PieChart';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { ChartSkeleton, ListSkeleton } from '@/components/ds/Skeleton';
import {
  useDateRange,
  useLocale,
  useMessages,
  usePropertyArraySeriesQuery,
  usePropertySeriesQuery,
  useTimezone,
} from '@/components/hooks';
import type { PropertyDataSource } from '@/components/hooks/queries/usePropertyFieldsQuery';
import { ListTable } from '@/components/metrics/ListTable';
import { renderDateLabels } from '@/lib/charts';
import { getChartBarColors } from '@/lib/colors';
import { generateTimeSeries } from '@/lib/date';
import { getSliceColor } from '@/lib/slices';
import type { EventDataSeriesPoint, PropertyFilter } from '@/lib/types';

export function PropertyChart({
  source,
  websiteId,
  propertyName,
  propertyFilters = [],
  eventName,
  seriesType = 'property',
}: {
  source: PropertyDataSource;
  websiteId: string;
  propertyName: string;
  propertyFilters?: PropertyFilter[];
  eventName?: string;
  seriesType?: 'property' | 'array';
}) {
  const { theme } = useTheme();
  const { t, labels } = useMessages();
  const { timezone } = useTimezone();
  const {
    dateRange: { startDate, endDate, unit },
  } = useDateRange({ timezone });
  const { locale, dateLocale } = useLocale();
  const propertySeriesQuery = usePropertySeriesQuery(
    source,
    websiteId,
    propertyName,
    propertyFilters,
    eventName,
    { enabled: seriesType === 'property' },
  );
  const arraySeriesQuery = usePropertyArraySeriesQuery(
    source,
    websiteId,
    propertyName,
    propertyFilters,
    eventName,
    { enabled: seriesType === 'array' },
  );
  const { data, isLoading, isFetching, error } =
    seriesType === 'array' ? arraySeriesQuery : propertySeriesQuery;

  const aggregated = useMemo(() => {
    if (!data) return [];
    const totals = data.reduce((obj: Record<string, number>, { x, y }) => {
      obj[x] = (obj[x] ?? 0) + y;
      return obj;
    }, {});
    return Object.entries(totals)
      .map(([value, total]) => ({ value, total: total as number }))
      .sort((a, b) => b.total - a.total);
  }, [data]);

  const valueLabels = useMemo(() => aggregated.map(({ value }) => value), [aggregated]);

  const chartData = useMemo(() => {
    if (!data) return;

    const map = data.reduce((obj: Record<string, EventDataSeriesPoint[]>, { x, t, y }) => {
      if (!obj[x]) obj[x] = [];
      obj[x].push({ x, t, y });
      return obj;
    }, {});

    if (!Object.keys(map).length) {
      return {
        datasets: [
          {
            data: generateTimeSeries([], startDate, endDate, unit, dateLocale),
            lineTension: 0,
            borderWidth: 1,
          },
        ],
      };
    }

    const keys = [
      ...valueLabels.filter(label => map[label]),
      ...Object.keys(map).filter(key => !valueLabels.includes(key)),
    ];

    return {
      datasets: keys.map((key, index) => ({
        label: key,
        data: generateTimeSeries(
          map[key].map(({ t, y }) => ({ x: t, y })),
          startDate,
          endDate,
          unit,
          dateLocale,
        ),
        lineTension: 0,
        ...getChartBarColors(theme, index),
        borderWidth: 1,
      })),
    };
  }, [data, startDate, endDate, unit, dateLocale, valueLabels, theme]);

  const renderXLabel = useCallback(renderDateLabels(unit, locale), [unit, locale]);
  const propertySum = useMemo(
    () => aggregated.reduce((sum, { total }) => sum + total, 0),
    [aggregated],
  );
  const tableData = useMemo(() => {
    if (!aggregated.length || propertySum === 0) return [];
    return aggregated.map(({ value, total }, index) => ({
      label: value,
      count: total,
      percent: 100 * (total / propertySum),
      color: getSliceColor(theme, index),
    }));
  }, [aggregated, propertySum, theme]);

  return (
    <Column gap="6">
      <LoadingPanel isLoading={isLoading} error={error} skeleton={<ChartSkeleton />}>
        {chartData && (
          <BarChart
            chartData={chartData}
            minDate={startDate}
            maxDate={endDate}
            unit={unit}
            stacked={true}
            renderXLabel={renderXLabel}
            height="400px"
          />
        )}
      </LoadingPanel>
      <LoadingPanel
        data={tableData}
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        skeleton={<ListSkeleton />}
      >
        <Grid columns={{ base: '1fr', md: '1fr 1fr' }} gap padding="2" alignItems="start">
          <ListTable title={propertyName} metric={t(labels.count)} data={tableData} />
          <PieChart data={tableData} showLegend={false} />
        </Grid>
      </LoadingPanel>
    </Column>
  );
}
