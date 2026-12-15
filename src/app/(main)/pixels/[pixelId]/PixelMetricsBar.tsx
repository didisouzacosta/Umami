import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MetricsSkeleton } from '@/components/ds/Skeleton';
import { useMessages } from '@/components/hooks';
import { useWebsiteStatsQuery } from '@/components/hooks/queries/useWebsiteStatsQuery';
import { MetricCard } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';
import { useMetricsComparison } from '@/components/metrics/useMetricsComparison';
import { formatLongNumber } from '@/lib/format';

export function PixelMetricsBar({
  pixelId,
}: {
  pixelId: string;
  showChange?: boolean;
  compareMode?: boolean;
}) {
  const { t, labels } = useMessages();
  const { data, isLoading, isFetching, isPlaceholderData, error } = useWebsiteStatsQuery({
    websiteId: pixelId,
  });
  const { showChange, changeLabel } = useMetricsComparison({ isPlaceholderData });

  const { pageviews, visitors, visits, comparison } = data || {};

  const metrics = data
    ? [
        {
          value: visitors,
          label: t(labels.visitors),
          change: visitors - comparison.visitors,
          formatValue: formatLongNumber,
        },
        {
          value: visits,
          label: t(labels.visits),
          change: visits - comparison.visits,
          formatValue: formatLongNumber,
        },
        {
          value: pageviews,
          label: t(labels.views),
          change: pageviews - comparison.pageviews,
          formatValue: formatLongNumber,
        },
      ]
    : null;

  return (
    <LoadingPanel
      data={metrics}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      skeleton={<MetricsSkeleton count={3} change={showChange} />}
    >
      <MetricsBar>
        {metrics?.map(({ label, value, prev, change, formatValue, reverseColors }: any) => {
          return (
            <MetricCard
              key={label}
              value={value}
              previousValue={prev}
              label={label}
              change={change}
              formatValue={formatValue}
              reverseColors={reverseColors}
              showChange={showChange}
              changeLabel={changeLabel}
            />
          );
        })}
      </MetricsBar>
    </LoadingPanel>
  );
}
