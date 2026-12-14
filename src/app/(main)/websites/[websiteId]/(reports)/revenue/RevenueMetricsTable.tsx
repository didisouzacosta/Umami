import { Grid } from '@umami/react-zen';
import { useMemo } from 'react';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { ListSkeleton } from '@/components/ds/Skeleton';
import {
  type RevenueMetricType,
  useMessages,
  useRevenueMetricsQuery,
  useShownValue,
} from '@/components/hooks';
import { ListTable } from '@/components/metrics/ListTable';
import { MetricLabel } from '@/components/metrics/MetricLabel';
import { formatLongCurrency } from '@/lib/format';

const MAX_ROWS = 10;

export interface RevenueMetricsTableProps {
  websiteId: string;
  currency: string;
  type: RevenueMetricType;
  title: string;
  totalRevenue: number;
  /** O total ainda é o do período ou filtro anterior. */
  isTotalPlaceholder?: boolean;
  enabled: boolean;
}

export function RevenueMetricsTable({
  websiteId,
  currency,
  type,
  title,
  totalRevenue,
  isTotalPlaceholder = false,
  enabled,
}: RevenueMetricsTableProps) {
  const { t, labels } = useMessages();
  const { data, isLoading, isFetching, isPlaceholderData, error } = useRevenueMetricsQuery(
    websiteId,
    { type, currency },
    { enabled },
  );

  const tableData = useMemo(
    () =>
      data
        ?.map(({ name, value, country }) => ({
          label: name,
          country,
          count: Number(value),
          percent: totalRevenue > 0 ? (value / totalRevenue) * 100 : 0,
        }))
        .slice(0, MAX_ROWS) || [],
    [data, totalRevenue],
  );
  // A porcentagem só vale com a lista e o total do mesmo período: até lá, ficam as linhas anteriores.
  const rows = useShownValue(tableData, isPlaceholderData || isTotalPlaceholder);

  return (
    <LoadingPanel
      data={data && rows}
      isFetching={isFetching || isTotalPlaceholder}
      isLoading={isLoading}
      error={error}
      skeleton={<ListSkeleton />}
    >
      <Grid padding="2">
        {data && (
          <ListTable
            title={title}
            metric={t(labels.revenue)}
            data={rows}
            formatCount={(n: number) => formatLongCurrency(n, currency)}
            renderLabel={(row: any) => <MetricLabel type={type} data={row} />}
          />
        )}
      </Grid>
    </LoadingPanel>
  );
}
