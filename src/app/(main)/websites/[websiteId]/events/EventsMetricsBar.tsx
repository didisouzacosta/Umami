import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MetricsSkeleton } from '@/components/ds/Skeleton';
import { useMessages } from '@/components/hooks';
import { useEventStatsQuery } from '@/components/hooks/queries/useEventStatsQuery';
import { MetricCard } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';
import { useMetricsComparison } from '@/components/metrics/useMetricsComparison';
import { formatLongNumber } from '@/lib/format';

export function EventsMetricsBar({ websiteId }: { websiteId: string }) {
  const { t, labels, getErrorMessage } = useMessages();
  const { data, isLoading, isFetching, isPlaceholderData, error } = useEventStatsQuery({
    websiteId,
  });
  const { showChange, changeLabel } = useMetricsComparison({ isPlaceholderData });

  const { events, visitors, visits, uniqueEvents, comparison } = data || {};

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
          value: events,
          label: t(labels.events),
          change: events - comparison.events,
          formatValue: formatLongNumber,
        },
        {
          value: uniqueEvents,
          label: t(labels.uniqueEvents),
          change: uniqueEvents - comparison.uniqueEvents,
          formatValue: formatLongNumber,
        },
      ]
    : null;

  return (
    <LoadingPanel
      data={metrics}
      isLoading={isLoading}
      isFetching={isFetching}
      error={getErrorMessage(error)}
      skeleton={<MetricsSkeleton count={4} change={showChange} />}
    >
      <MetricsBar>
        {metrics?.map(({ label, value, change, formatValue }) => {
          return (
            <MetricCard
              key={label}
              value={value}
              label={label}
              change={change}
              formatValue={formatValue}
              showChange={showChange}
              changeLabel={changeLabel}
            />
          );
        })}
      </MetricsBar>
    </LoadingPanel>
  );
}
