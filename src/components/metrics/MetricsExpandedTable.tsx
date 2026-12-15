import { Column, DataColumn, Row, SearchField } from '@umami/react-zen';
import { type ReactNode, useEffect, useState } from 'react';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { OverlayScrollArea } from '@/components/common/OverlayScrollArea';
import { Pager } from '@/components/common/Pager';
import { RefreshCard } from '@/components/common/RefreshCard';
import { DataTable } from '@/components/ds/DataTable';
import { TableSkeleton } from '@/components/ds/Skeleton';
import { useMessages, useMobile, useWebsiteExpandedMetricsQuery } from '@/components/hooks';
import { DownloadButton } from '@/components/input/DownloadButton';
import { MetricLabel } from '@/components/metrics/MetricLabel';
import { DEFAULT_PAGE_SIZE, SESSION_COLUMNS } from '@/lib/constants';
import { formatShortTime } from '@/lib/format';
import styles from './MetricsExpandedTable.module.css';

export interface MetricsExpandedTableProps {
  websiteId: string;
  type?: string;
  title?: string;
  dataFilter?: (data: any) => any;
  onSearch?: (search: string) => void;
  params?: { [key: string]: any };
  allowSearch?: boolean;
  allowDownload?: boolean;
  renderLabel?: (row: any, index: number) => ReactNode;
  children?: ReactNode;
}

export function MetricsExpandedTable({
  websiteId,
  type,
  title,
  params,
  allowSearch = true,
  allowDownload = true,
  children,
}: MetricsExpandedTableProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { t, labels } = useMessages();
  const { isMobile } = useMobile();
  const isType = ['browser', 'country', 'device', 'os'].includes(type);
  const showBounceDuration = SESSION_COLUMNS.includes(type);

  const { data, isLoading, isFetching, error } = useWebsiteExpandedMetricsQuery(websiteId, {
    type,
    search: isType ? undefined : search,
    ...params,
  });

  useEffect(() => {
    setPage(1);
  }, [type, search]);

  const items = data?.map(({ name, ...props }) => ({ label: name, ...props }));
  const pageItems = items?.slice((page - 1) * DEFAULT_PAGE_SIZE, page * DEFAULT_PAGE_SIZE);

  return (
    <>
      <Row alignItems="center" paddingBottom="3">
        {allowSearch && (
          <SearchField
            value={search}
            onSearch={setSearch}
            delay={300}
            className="w-full max-w-md"
          />
        )}
        <Row justifyContent="flex-end" flexGrow={1} gap>
          {children}
          {allowDownload && <DownloadButton filename={type} data={data} />}
        </Row>
      </Row>
      <div className={styles.results}>
        <RefreshCard>
          <LoadingPanel
            data={data}
            isFetching={isFetching}
            isLoading={isLoading}
            error={error}
            height="100%"
            loadingIcon="spinner"
            skeleton={<TableSkeleton displayMode={isMobile ? 'cards' : 'table'} />}
          >
            <OverlayScrollArea
              orientation="both"
              style={{
                height: '100%',
                minHeight: 0,
                // Em cartões, a margem direita é igual à esquerda.
                ['--overlay-scrollbar-viewport-padding-right' as string]: isMobile ? '0px' : '14px',
                ['--overlay-scrollbar-vertical-margin-right' as string]: '6px',
              }}
            >
              <Column paddingRight={isMobile ? undefined : '3'}>
                {pageItems && (
                  <DataTable data={pageItems} displayMode={isMobile ? 'cards' : 'table'}>
                    <DataColumn id="label" label={title} width="minmax(150px, 2fr)" align="start">
                      {row => (
                        <Row overflow="hidden">
                          <MetricLabel type={type} data={row} />
                        </Row>
                      )}
                    </DataColumn>
                    <DataColumn id="visitors" label={t(labels.visitors)} align="end" width="96px">
                      {row => row?.visitors?.toLocaleString()}
                    </DataColumn>
                    <DataColumn id="visits" label={t(labels.visits)} align="end" width="72px">
                      {row => row?.visits?.toLocaleString()}
                    </DataColumn>
                    <DataColumn id="pageviews" label={t(labels.views)} align="end" width="96px">
                      {row => row?.pageviews?.toLocaleString()}
                    </DataColumn>
                    {showBounceDuration && [
                      <DataColumn
                        key="bounceRate"
                        id="bounceRate"
                        label={t(labels.bounceRate)}
                        align="end"
                        width="96px"
                      >
                        {row => {
                          const n = (Math.min(row?.visits, row?.bounces) / row?.visits) * 100;
                          return `${Math.round(+n)}%`;
                        }}
                      </DataColumn>,

                      <DataColumn
                        key="visitDuration"
                        id="visitDuration"
                        label={t(labels.visitDuration)}
                        align="end"
                        width="96px"
                      >
                        {row => {
                          const n = row?.totaltime / row?.visits;
                          return `${+n < 0 ? '-' : ''}${formatShortTime(Math.abs(~~n), ['m', 's'], ' ')}`;
                        }}
                      </DataColumn>,
                    ]}
                  </DataTable>
                )}
              </Column>
            </OverlayScrollArea>
          </LoadingPanel>
        </RefreshCard>
      </div>
      {items && items.length > 0 && (
        <Row paddingTop="3">
          <Pager
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            count={items.length}
            onPageChange={setPage}
          />
        </Row>
      )}
    </>
  );
}
