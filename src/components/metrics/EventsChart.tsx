import { useTheme } from '@umami/react-zen';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart, type BarChartProps } from '@/components/charts/BarChart';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { ChartSkeleton } from '@/components/ds/Skeleton';
import {
  useBarDrillDown,
  useDateRange,
  useLocale,
  useTimezone,
  useWebsiteEventsSeriesQuery,
} from '@/components/hooks';
import { renderDateLabels } from '@/lib/charts';
import { getChartBarColors, getChartColorIndexes } from '@/lib/colors';
import { generateTimeSeries } from '@/lib/date';

export interface EventsChartProps extends BarChartProps {
  websiteId: string;
  focusLabel?: string;
  limit?: number;
  allowBarDrill?: boolean;
}

export function EventsChart({ websiteId, focusLabel, limit, allowBarDrill }: EventsChartProps) {
  const { theme } = useTheme();
  const { timezone } = useTimezone();
  const {
    dateRange: { startDate, endDate, unit },
  } = useDateRange({ timezone: timezone });
  const handleBarClick = useBarDrillDown(unit, allowBarDrill);
  const { locale, dateLocale } = useLocale();
  const { data, isLoading, error } = useWebsiteEventsSeriesQuery(websiteId, { limit });
  const [label, setLabel] = useState<string>(focusLabel);
  const [hiddenLabels, setHiddenLabels] = useState<Set<string>>(() => new Set());

  const handleLegendClick = useCallback((legendLabel: string, willBeHidden: boolean) => {
    setHiddenLabels(prev => {
      const next = new Set(prev);
      if (willBeHidden) next.add(legendLabel);
      else next.delete(legendLabel);
      return next;
    });
  }, []);

  const chartData: any = useMemo(() => {
    if (!data) return;

    const map = (data as any[]).reduce((obj, { x, t, y }) => {
      if (!obj[x]) {
        obj[x] = [];
      }

      obj[x].push({ x: t, y });

      return obj;
    }, {});

    if (!map || Object.keys(map).length === 0) {
      return {
        datasets: [
          {
            data: generateTimeSeries([], startDate, endDate, unit, dateLocale),
            lineTension: 0,
            borderWidth: 1,
          },
        ],
      };
    } else {
      const colorIndexes = getChartColorIndexes(Object.keys(map));

      return {
        datasets: Object.keys(map).map(key => ({
          label: key,
          data: generateTimeSeries(map[key], startDate, endDate, unit, dateLocale),
          lineTension: 0,
          ...getChartBarColors(theme, colorIndexes[key]),
          borderWidth: 1,
        })),
        focusLabel,
      };
    }
  }, [data, startDate, endDate, unit, focusLabel, theme]);

  useEffect(() => {
    if (label !== focusLabel) {
      setLabel(focusLabel);
    }
  }, [focusLabel]);

  const renderXLabel = useCallback(renderDateLabels(unit, locale), [unit, locale]);

  return (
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
          hiddenLabels={hiddenLabels}
          onLegendClick={handleLegendClick}
          onBarClick={handleBarClick}
        />
      )}
    </LoadingPanel>
  );
}
