import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MetricsSkeleton } from '@/components/ds/Skeleton';
import { useDateRange } from '@/components/hooks';
import { useRevenueStatsQuery } from '@/components/hooks/queries/useRevenueStatsQuery';
import { RevenueMetricsBar } from './RevenueMetricsBar';
import { useBoardRevenueCurrency } from './useBoardRevenueCurrency';

export function BoardRevenueMetricsBar({
  websiteId,
  currency: selectedCurrency,
}: {
  websiteId: string;
  currency?: string;
}) {
  const currency = useBoardRevenueCurrency(selectedCurrency);
  const { compare } = useDateRange();
  const { data, isLoading, isFetching, isPlaceholderData, error } = useRevenueStatsQuery({
    websiteId,
    currency,
    compare,
  });

  return (
    <LoadingPanel
      data={data}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      skeleton={<MetricsSkeleton count={5} change />}
    >
      {data && (
        <RevenueMetricsBar data={data} currency={currency} isPlaceholderData={isPlaceholderData} />
      )}
    </LoadingPanel>
  );
}
