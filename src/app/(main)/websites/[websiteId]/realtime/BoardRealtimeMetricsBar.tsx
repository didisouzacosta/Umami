import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MetricsSkeleton } from '@/components/ds/Skeleton';
import { useRealtimeQuery } from '@/components/hooks';
import { RealtimeHeader } from './RealtimeHeader';

export function BoardRealtimeMetricsBar({ websiteId }: { websiteId: string }) {
  const { data, isLoading, error } = useRealtimeQuery(websiteId);

  return (
    <LoadingPanel
      data={data}
      isLoading={isLoading}
      error={error}
      skeleton={<MetricsSkeleton count={4} />}
    >
      <RealtimeHeader data={data} />
    </LoadingPanel>
  );
}
