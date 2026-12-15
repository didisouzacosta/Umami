import { Column, Grid, Heading, Text, useTheme } from '@umami/react-zen';
import { PieChart } from '@/components/charts/PieChart';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import { useMessages, useUTMMetricsQuery } from '@/components/hooks';
import { ListTable } from '@/components/metrics/ListTable';
import { UTM_PARAMS } from '@/lib/constants';
import { getSliceColor, MAX_UTM_SLICES } from '@/lib/slices';

export interface UTMProps {
  websiteId: string;
  startDate: Date;
  endDate: Date;
}

export function UTM(props: UTMProps) {
  return (
    <Column gap>
      {UTM_PARAMS.map(param => (
        <UTMDimension key={param} {...props} param={param} />
      ))}
    </Column>
  );
}

function UTMDimension({ websiteId, startDate, endDate, param }: UTMProps & { param: string }) {
  const { theme } = useTheme();
  const { t, labels } = useMessages();
  const {
    data: items = [],
    error,
    isLoading,
  } = useUTMMetricsQuery({ websiteId, startDate, endDate, type: param });
  const total = items.reduce((sum, { views }) => {
    return +sum + +views;
  }, 0);
  const rows = items.map(({ utm, views }, index) => ({
    label: utm,
    count: views,
    percent: (views / total) * 100,
    color: getSliceColor(theme, index, MAX_UTM_SLICES),
  }));

  return (
    <LoadingPanel data={items} isLoading={isLoading} error={error} minHeight="300px">
      <Panel>
        <Grid columns={{ base: '1fr', md: '1fr 1fr' }} gap="6">
          <Column>
            <Heading>
              <Text transform="capitalize">{param.replace(/^utm_/, '')}</Text>
            </Heading>
            <ListTable metric={t(labels.views)} data={rows} />
          </Column>
          <Column>
            <PieChart data={rows} limit={MAX_UTM_SLICES} showLegend={false} />
          </Column>
        </Grid>
      </Panel>
    </LoadingPanel>
  );
}
