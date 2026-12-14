import { useTheme } from '@umami/react-zen';
import { useCallback, useMemo } from 'react';
import { BarChart, type BarChartProps } from '@/components/charts/BarChart';
import { Empty } from '@/components/common/Empty';
import { ChartSkeleton } from '@/components/ds/Skeleton';
import { useLocale, useMessages } from '@/components/hooks';
import { getCompareStyle, hasChartValues, renderDateLabels } from '@/lib/charts';
import { getThemeColors } from '@/lib/colors';
import { generateTimeSeries } from '@/lib/date';

export interface PageviewsChartProps extends BarChartProps {
  data: {
    pageviews: any[];
    sessions: any[];
    compare?: {
      pageviews: any[];
      sessions: any[];
    };
  };
  unit: string;
  height?: string;
  isLoading?: boolean;
}

const BAR = { type: 'bar', barPercentage: 0.9, categoryPercentage: 0.9 };

export function PageviewsChart({
  data,
  unit,
  minDate,
  maxDate,
  isLoading,
  height = '400px',
  renderXLabel,
  ...props
}: PageviewsChartProps) {
  const { t, labels } = useMessages();
  const { theme } = useTheme();
  const { locale, dateLocale } = useLocale();
  const { colors } = useMemo(() => getThemeColors(theme), [theme]);

  const chartData: any = useMemo(() => {
    if (!data) return;

    const { visitors, views, compare } = colors.chart;
    const visitorsLabel = t(labels.visitors);
    const viewsLabel = t(labels.views);
    const getSeries = (series: any[]) =>
      generateTimeSeries(series, minDate, maxDate, unit, dateLocale);
    const getPreviousLabel = (label: string) =>
      `${label} · ${t(labels.previous).toLocaleLowerCase(locale)}`;

    // `order` é a ordem de desenho: o período anterior fica por cima das barras.
    return {
      __id: Date.now(),
      datasets: [
        { ...BAR, ...visitors, label: visitorsLabel, data: getSeries(data.sessions), order: 3 },
        { ...BAR, ...views, label: viewsLabel, data: getSeries(data.pageviews), order: 4 },
        ...(data.compare
          ? [
              {
                ...getCompareStyle(compare.visitors),
                label: getPreviousLabel(visitorsLabel),
                data: getSeries(data.compare.sessions),
                order: 2,
              },
              {
                ...getCompareStyle(compare.views),
                label: getPreviousLabel(viewsLabel),
                data: getSeries(data.compare.pageviews),
                order: 1,
              },
            ]
          : []),
      ],
    };
  }, [data, locale, colors, t]);

  const isEmpty =
    // Uma nota precisa do eixo, mesmo num período sem visitas.
    !props.annotations?.length &&
    !hasChartValues(
      data?.sessions,
      data?.pageviews,
      data?.compare?.sessions,
      data?.compare?.pageviews,
    );

  const getPlaceholder = () => {
    if (isLoading) {
      return (
        <div role="status" aria-label={t(labels.loading)}>
          <ChartSkeleton height={height} />
        </div>
      );
    }

    return isEmpty ? <Empty /> : undefined;
  };

  const renderDateLabel = useCallback(renderDateLabels(unit, locale), [unit, locale]);

  return (
    <BarChart
      {...props}
      chartData={chartData}
      unit={unit}
      minDate={minDate}
      maxDate={maxDate}
      renderXLabel={renderXLabel ?? renderDateLabel}
      height={height}
      placeholder={getPlaceholder()}
    />
  );
}
