import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Detail, Details } from '@/components/ds/Details';
import { useEventDataQuery } from '@/components/hooks';
import { getDisplayValue } from '@/lib/data';

export function EventData({ websiteId, eventId }: { websiteId: string; eventId: string }) {
  const { data, isLoading, error } = useEventDataQuery(websiteId, eventId);

  return (
    <LoadingPanel isLoading={isLoading} error={error}>
      <Details compact>
        {data?.map(row => (
          <Detail key={row.dataKey} label={row.dataKey}>
            {getDisplayValue(row)}
          </Detail>
        ))}
      </Details>
    </LoadingPanel>
  );
}
