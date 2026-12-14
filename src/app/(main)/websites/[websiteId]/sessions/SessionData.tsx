import { Badge } from '@/components/common/Badge';
import { Empty } from '@/components/common/Empty';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Detail, Details } from '@/components/ds/Details';
import { useSessionDataQuery } from '@/components/hooks';
import { DATA_TYPES } from '@/lib/constants';
import { getDisplayValue } from '@/lib/data';

export function SessionData({ websiteId, sessionId }: { websiteId: string; sessionId: string }) {
  const { data, isLoading, error } = useSessionDataQuery(websiteId, sessionId);

  return (
    <LoadingPanel data={data} isLoading={isLoading} error={error}>
      {!data?.length && <Empty />}
      <Details>
        {data?.map(row => (
          <Detail key={row.dataKey} label={row.dataKey}>
            <span>{getDisplayValue(row)}</span>
            <Badge variant="gray">{DATA_TYPES[row.dataType]}</Badge>
          </Detail>
        ))}
      </Details>
    </LoadingPanel>
  );
}
