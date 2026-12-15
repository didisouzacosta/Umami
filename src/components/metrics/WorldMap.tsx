import { Column, type ColumnProps } from '@umami/react-zen';
import { useEffect, useMemo, useState } from 'react';
import { ChartTooltip, ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { Empty } from '@/components/common/Empty';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { MapSkeleton } from '@/components/ds/Skeleton';
import {
  useCountryNames,
  useLocale,
  useMessages,
  useWebsiteMetricsQuery,
} from '@/components/hooks';
import { getMarkerPlacement, getMarkerSize, type MarkerSize } from '@/lib/online';
import { getMapSummary } from '@/lib/world-map';
import { WORLD_MAP } from '@/lib/world-map-data';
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

/** O desenho do marcador online, no mapa e na legenda. */
export function MarkerShape({ size, active }: { size: MarkerSize; active?: boolean }) {
  return (
    <span className={styles.markerShape} data-size={size} data-active={active || undefined}>
      <span className={styles.halo} />
      <span className={styles.pulse} />
      <span className={styles.dot} />
    </span>
  );
}

export interface OnlineMapProps {
  /** Visitantes online por código de país. */
  counts: Record<string, number>;
  /** O país filtrado no painel. */
  selected?: string;
  onSelect?: (code?: string) => void;
  /** Tooltip aberto de início (galeria). */
  active?: string;
}

/**
 * Online agora (E0.6.10): o mapa neutro, com um marcador no centro de cada país com gente online.
 * Clicar no marcador escolhe o país; clicar de novo volta a todos.
 */
export function OnlineMap({ counts, selected, onSelect, active: initialActive }: OnlineMapProps) {
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const { locale } = useLocale();
  const { t, labels, messages } = useMessages();
  const { countryNames } = useCountryNames(locale);
  const online = t(labels.online).toLocaleLowerCase(locale);

  const countries = Object.entries(counts)
    .filter(([code, count]) => count > 0 && WORLD_MAP[code])
    .sort(([, a], [, b]) => a - b);
  const active = hovered ?? focused ?? initialActive;
  const getName = (code: string) => countryNames[code] || t(labels.unknown);
  const getOnline = (count: number) => `${count.toLocaleString(locale)} ${online}`;
  const summary = getMapSummary(
    countries.map(([x, y]) => ({ x, y })),
    ({ x, y }) => `${getName(x)}: ${getOnline(y)}`,
  );
  const tooltip = active && counts[active] > 0 && WORLD_MAP[active] && (
    <div
      className={styles.markerTooltip}
      data-side={getMarkerPlacement(WORLD_MAP[active].center).side}
      style={getMarkerPlacement(WORLD_MAP[active].center)}
    >
      <ChartTooltipCard
        title={getName(active)}
        value={getOnline(counts[active])}
        color="var(--zen-status-success)"
      />
    </div>
  );

  const legend = (
    <div className={styles.onlineLegend} aria-hidden="true">
      {(
        [
          ['small', '1'],
          ['medium', t(messages.range, { min: 2, max: 4 })],
          ['large', t(messages.orMore, { count: 5 })],
        ] as const
      ).map(([size, text]) => (
        <span key={size} className={styles.onlineLegendItem}>
          <MarkerShape size={size} />
          {text}
        </span>
      ))}
    </div>
  );

  return (
    <div className={styles.root}>
      <DotMap
        values={{}}
        label={`${t(labels.countries)}. ${summary || t(messages.noOneOnline)}`}
        legend={legend}
        overlay={
          <div className={styles.markers}>
            {countries.map(([code, count]) => {
              const { left, top } = getMarkerPlacement(WORLD_MAP[code].center);

              return (
                <button
                  key={code}
                  type="button"
                  className={styles.marker}
                  style={{ left, top }}
                  data-active={code === active || undefined}
                  aria-pressed={code === selected}
                  aria-label={`${getName(code)}: ${getOnline(count)}`}
                  onClick={() => onSelect?.(code === selected ? undefined : code)}
                  onPointerEnter={() => setHovered(code)}
                  onPointerLeave={() => setHovered(undefined)}
                  onFocus={() => setFocused(code)}
                  onBlur={() => setFocused(undefined)}
                >
                  <MarkerShape size={getMarkerSize(count)} active={code === active} />
                </button>
              );
            })}
            {tooltip}
            {!countries.length && (
              <div className={styles.mapEmpty}>
                <Empty message={t(messages.noOneOnline)} />
              </div>
            )}
          </div>
        }
      />
    </div>
  );
}
