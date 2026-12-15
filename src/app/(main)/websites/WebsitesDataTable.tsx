import type { ReactNode } from 'react';
import { DataGrid } from '@/components/common/DataGrid';
import Link from '@/components/common/Link';
import { SiteCardSkeleton } from '@/components/ds/Skeleton';
import { useLoginQuery, useNavigation, useUserWebsitesQuery } from '@/components/hooks';
import { WebsitesTable } from './WebsitesTable';

export function WebsitesDataTable({
  userId,
  teamId,
  showActions = true,
  renderEmpty,
}: {
  userId?: string;
  teamId?: string;
  showActions?: boolean;
  /** Só a lista de sites passa: as configurações ficam com o vazio genérico. */
  renderEmpty?: () => ReactNode;
}) {
  const { user } = useLoginQuery();
  const queryResult = useUserWebsitesQuery({ userId: userId || user?.id, teamId });
  const { renderUrl } = useNavigation();

  const renderLink = (row: any) => (
    <Link href={renderUrl(`/websites/${row.id}`, false)}>{row.name}</Link>
  );

  return (
    <DataGrid
      query={queryResult}
      allowSearch
      allowPaging
      renderEmpty={renderEmpty}
      cardSkeleton={<SiteCardSkeleton />}
    >
      {({ data }) => (
        <WebsitesTable data={data} showActions={showActions} renderLink={renderLink} />
      )}
    </DataGrid>
  );
}
