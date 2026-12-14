import { Column, type ColumnProps } from '@umami/react-zen';
import { useEffect, useMemo, useState } from 'react';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MapSkeleton } from '@/components/ds/Skeleton';
import {
  useCountryNames,
  useLocale,
  useMessages,
  useWebsiteMetricsQuery,
} from '@/components/hooks';
import { getMapSummary } from '@/lib/world-map';
import { DotMap } from './DotMap';
import styles from './DotMap.module.css';

export interface WorldMapProps extends ColumnProps {
  websiteId?: string;
  data?: any[];
}

export function WorldMap({ websiteId, data, className, ...props }: WorldMapProps) {
  const [active, setActive] = useState<string>();
  const { locale } = useLocale();
  const { t, labels } = useMessages();
  const { countryNames } = useCountryNames(locale);
  const visitorsLabel = t(labels.visitors).toLocaleLowerCase(locale);

  const query = useWebsiteMetricsQuery(websiteId, { type: 'country' });
  const rows = data ?? query.data;

  const values = useMemo(
    () => Object.fromEntries((rows ?? []).map(({ x, y }) => [x, Number(y)])),
    [rows],
  );

  const getName = (code: string) => countryNames[code] || t(labels.unknown);
  const getVisitors = (value = 0) => `${value.toLocaleString(locale)} ${visitorsLabel}`;
  const summary = getMapSummary(
    (rows ?? []).map(({ x, y }) => ({ x, y: Number(y) })),
    ({ x, y }) => `${getName(x)}: ${getVisitors(y)}`,
  );

  // No celular não há "sair de cima": tocar fora do mapa fecha o tooltip.
  useEffect(() => {
    if (!active) return;

    const close = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') setActive(undefined);
    };
    document.addEventListener('pointerdown', close, { capture: true });
    return () => document.removeEventListener('pointerdown', close, { capture: true });
  }, [active]);

  return (
    <Column
      {...props}
      className={className ? `${styles.root} ${className}` : styles.root}
      style={{ margin: 'auto 0', ...props.style }}
    >
      <LoadingPanel
        data={rows}
        isLoading={!data && query.isLoading}
        isFetching={!data && query.isFetching}
        error={!data && query.error}
        skeleton={<MapSkeleton />}
      >
        <DotMap
          values={values}
          label={`${t(labels.countries)}. ${summary}`}
          active={active}
          onActiveChange={setActive}
        />
        {active && (
          <ChartTooltip
            title={getName(active)}
            value={getVisitors(values[active])}
            color="var(--zen-primary)"
          />
        )}
      </LoadingPanel>
    </Column>
  );
}
