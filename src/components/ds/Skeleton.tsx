import type { CSSProperties, ReactNode } from 'react';
import { useMobile } from '@/components/hooks/useMobile';
import { MetricsBar } from '@/components/metrics/MetricsBar';
import type { DisplayMode } from '@/lib/table-cards';
import grid from './CardGrid.module.css';
import styles from './Skeleton.module.css';

const BARS = [46, 62, 54, 77, 69, 92, 85, 100, 77, 62, 69, 54];
const LABELS = [50, 44, 30, 60, 40];
const CELLS = [
  [36, 40, 28],
  [32, 42, 26],
  [44, 32, 30],
  [28, 36, 24],
];

const space = (units: number) => `calc(var(--spacing) * ${units})`;
const range = (length: number) => Array.from({ length }, (_, index) => index);

function Block({
  width,
  height,
  className,
}: {
  width?: number;
  height?: CSSProperties['height'];
  className?: string;
}) {
  return (
    <span
      className={className ? `${styles.block} ${className}` : styles.block}
      style={{ width: width && space(width), height }}
    />
  );
}

function Skeleton({ children }: { children: ReactNode }) {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      {children}
    </div>
  );
}

/** Barra de métricas. `change` reserva a linha da variação, para o conteúdo não pular ao entrar. */
export function MetricsSkeleton({
  count = 4,
  change = false,
  joined,
  className,
}: {
  count?: number;
  change?: boolean;
  joined?: boolean;
  className?: string;
}) {
  return (
    <Skeleton>
      <MetricsBar joined={joined}>
        {range(count).map(index => (
          <div key={index} className={className ? `${styles.metric} ${className}` : styles.metric}>
            <Block width={18} />
            <Block className={styles.value} />
            {change && <Block className={styles.change} />}
          </div>
        ))}
      </MetricsBar>
    </Skeleton>
  );
}

export function ChartSkeleton({ height = '400px' }: { height?: CSSProperties['height'] }) {
  return (
    <Skeleton>
      <div className={styles.chart} style={{ height }}>
        {BARS.map((percent, index) => (
          <Block key={index} className={styles.column} height={`${percent}%`} />
        ))}
      </div>
    </Skeleton>
  );
}

/** Mapa de pontos, na proporção dele. */
export function MapSkeleton() {
  return (
    <Skeleton>
      <Block className={styles.map} />
    </Skeleton>
  );
}

/** Grade do tráfego semanal, no tamanho dela em cada largura. */
export function WeeklySkeleton() {
  return (
    <Skeleton>
      <div className={styles.weeklyRoot}>
        <Block className={styles.weekly} />
      </div>
    </Skeleton>
  );
}

export function ListSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Skeleton>
      <div className={styles.list}>
        {range(rows).map(index => (
          <div key={index} className={styles.row}>
            <div className={styles.label}>
              <Block width={LABELS[index % LABELS.length]} />
            </div>
            <Block width={10} />
            <Block width={8} />
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

/** Cartão de site carregando (L7.1): ícone, nome e domínio em cima; total, criação e minigráfico embaixo. */
export function SiteCardSkeleton() {
  return (
    <div className={styles.siteCard}>
      <div className={styles.siteRow}>
        <div className={styles.siteHeader}>
          <Block className={styles.siteIcon} />
          <div className={styles.lines}>
            <Block width={30} />
            <Block width={24} className={styles.thin} />
          </div>
        </div>
      </div>
      <div className={styles.siteRow}>
        <div className={styles.lines}>
          <Block width={36} />
          <Block width={22} className={styles.thin} />
        </div>
        <Block className={styles.pill} />
      </div>
    </div>
  );
}

/**
 * Tabela ou, no celular, cartões: a mesma regra do `DataTable`. `card` é o cartão carregando de uma
 * lista com cartão próprio (`renderCard`), na mesma grade dele.
 */
export function TableSkeleton({
  rows = 8,
  displayMode,
  card,
}: {
  rows?: number;
  displayMode?: DisplayMode;
  card?: ReactNode;
}) {
  const { isPhone } = useMobile();

  if ((displayMode ?? (isPhone ? 'cards' : 'table')) === 'cards') {
    if (card) {
      return (
        <Skeleton>
          <div className={grid.root}>
            <div className={grid.grid}>
              {range(4).map(index => (
                <div key={index}>{card}</div>
              ))}
            </div>
          </div>
        </Skeleton>
      );
    }

    return (
      <Skeleton>
        <div className={styles.cards}>
          {range(4).map(index => (
            <div key={index} className={styles.card}>
              <Block width={LABELS[index]} />
              <Block width={60} />
              <Block width={44} />
            </div>
          ))}
        </div>
      </Skeleton>
    );
  }

  return (
    <Skeleton>
      <div className={styles.table}>
        <div className={styles.tableHeader}>
          {[12, 14, 16].map(width => (
            <div key={width} className={styles.cell}>
              <Block width={width} />
            </div>
          ))}
        </div>
        {range(rows).map(index => (
          <div key={index} className={styles.tableRow}>
            {CELLS[index % CELLS.length].map(width => (
              <div key={width} className={styles.cell}>
                <Block width={width} />
              </div>
            ))}
            <div className={styles.cell}>
              <Block className={styles.action} />
            </div>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}
