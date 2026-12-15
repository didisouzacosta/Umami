import { WebsitesTable } from '@/app/(main)/websites/WebsitesTable';
import { DataGrid } from '@/components/common/DataGrid';
import { SiteCardSkeleton } from '@/components/ds/Skeleton';
import { useUserWebsitesQuery } from '@/components/hooks';

export function UserWebsites({ userId }) {
  const queryResult = useUserWebsitesQuery({ userId });

  return (
    <DataGrid query={queryResult} cardSkeleton={<SiteCardSkeleton />}>
      {({ data }) => <WebsitesTable data={data} showActions />}
    </DataGrid>
  );
}
