import type { UseQueryResult } from '@tanstack/react-query';
import { Column, SearchField } from '@umami/react-zen';
import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Empty } from '@/components/common/Empty';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Pager } from '@/components/common/Pager';
import { RefreshCard } from '@/components/common/RefreshCard';
import { ViewToggle } from '@/components/common/ViewToggle';
import { TableSkeleton } from '@/components/ds/Skeleton';
import { useMessages, useMobile, useNavigation } from '@/components/hooks';
import { getItem, setItem } from '@/lib/storage';
import { type DisplayMode, getDisplayMode } from '@/lib/table-cards';
import type { PageResult } from '@/lib/types';
import styles from './DataGrid.module.css';

const DEFAULT_SEARCH_DELAY = 600;
const DISPLAY_MODE_STORAGE_KEY = 'umami.datagrid.displayMode';

export interface DataGridProps {
  query: UseQueryResult<PageResult<any>, any>;
  searchDelay?: number;
  allowSearch?: boolean;
  allowPaging?: boolean;
  autoFocus?: boolean;
  renderActions?: () => ReactNode;
  renderEmpty?: () => ReactNode;
  /** O cartão carregando de uma lista com cartão próprio (`renderCard` da `DataTable`). */
  cardSkeleton?: ReactNode;
  children: ReactNode | ((data: any) => ReactNode);
}

export function DataGrid({
  query,
  searchDelay = 600,
  allowSearch,
  allowPaging = true,
  autoFocus,
  renderActions,
  renderEmpty = () => <Empty />,
  cardSkeleton,
  children,
}: DataGridProps) {
  const { t, labels } = useMessages();
  const { data, error, isLoading, isFetching, refetch } = query;
  const { router, updateParams, query: queryParams } = useNavigation();
  const [search, setSearch] = useState(queryParams?.search || data?.search || '');
  const pushedSearch = useRef<string | null>(null);
  const showPager = allowPaging && data && data.count > 0;
  const { breakpoint, isPhone } = useMobile();
  const [userDisplayMode, setUserDisplayMode] = useState<DisplayMode | null>(() => {
    const stored = getItem(DISPLAY_MODE_STORAGE_KEY);
    return stored === 'table' || stored === 'cards' ? stored : null;
  });

  const displayMode = getDisplayMode({ breakpoint, chosen: userDisplayMode });

  const handleDisplayModeChange = (next: DisplayMode) => {
    setItem(DISPLAY_MODE_STORAGE_KEY, next);
    setUserDisplayMode(next);
  };

  const handleSearch = (value: string) => {
    if (value !== search) {
      setSearch(value);
    }
  };

  const handlePageChange = useCallback(
    (page: number) => {
      router.push(updateParams({ search, page }));
    },
    [router, updateParams, search],
  );

  useEffect(() => {
    const currentSearch = queryParams?.search || '';
    const isOwnPush = currentSearch === pushedSearch.current;

    // Clear on every URL change so a push that never landed can't hide a later one.
    pushedSearch.current = null;

    // The URL is catching up with our own debounced push: keep anything typed since then.
    if (isOwnPush) {
      return;
    }

    setSearch(currentSearch);
  }, [queryParams?.search]);

  useEffect(() => {
    const currentSearch = queryParams?.search || '';

    if (search === currentSearch) {
      return;
    }

    const timer = window.setTimeout(() => {
      pushedSearch.current = search;
      router.push(updateParams({ search: search || undefined, page: 1 }));
    }, searchDelay || DEFAULT_SEARCH_DELAY);

    return () => window.clearTimeout(timer);
  }, [queryParams?.search, router, search, searchDelay, updateParams]);

  const child = data ? (typeof children === 'function' ? children(data) : children) : null;

  const isPending = isLoading || isFetching;
  const hasRows = !isPending && !error && data?.data?.length > 0;
  const showBar = allowSearch || renderActions || !isPhone;

  return (
    <Column gap="6" minHeight="300px">
      {showBar && (
        <div className={styles.bar}>
          {allowSearch && (
            <div className={styles.search}>
              <SearchField
                value={search}
                onSearch={handleSearch}
                delay={0}
                autoFocus={autoFocus}
                placeholder={t(labels.search)}
                className="w-full"
              />
            </div>
          )}
          {(renderActions || !isPhone) && (
            <div className={styles.actions}>
              {renderActions?.()}
              {!isPhone && <ViewToggle value={displayMode} onChange={handleDisplayModeChange} />}
            </div>
          )}
        </div>
      )}
      <div
        className={
          displayMode === 'table' && (isPending || hasRows)
            ? `${styles.content} ${styles.box}`
            : styles.content
        }
      >
        <RefreshCard>
          <LoadingPanel
            data={data?.data}
            isLoading={isLoading}
            isFetching={isFetching}
            error={error}
            skeleton={<TableSkeleton displayMode={displayMode} card={cardSkeleton} />}
            onRetry={refetch && (() => refetch())}
            renderEmpty={renderEmpty}
          >
            {data && (
              <Column>
                {isValidElement(child)
                  ? cloneElement(child as ReactElement<any>, { displayMode })
                  : child}
              </Column>
            )}
          </LoadingPanel>
          {showPager && (
            <div className={styles.pager}>
              <Pager
                page={data.page}
                pageSize={data.pageSize}
                count={data.count}
                isCapped={data.isCapped}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </RefreshCard>
      </div>
    </Column>
  );
}
