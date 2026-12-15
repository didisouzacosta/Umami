import { WebsiteSparkline } from '@/app/(main)/websites/WebsiteSparkline';
import { ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { DistributionBarChart } from '@/components/charts/DistributionBarChart';
import { PieChart } from '@/components/charts/PieChart';
import { WeeklySkeleton } from '@/components/ds/Skeleton';
import { WeeklyGrid } from '@/components/metrics/WeeklyTraffic';
import styles from './galeria.module.css';

const SOURCES = [
  { label: 'google', count: 412 },
  { label: 'newsletter', count: 268 },
  { label: 'linkedin', count: 154 },
  { label: 'twitter', count: 96 },
];

export function RoscaSection() {
  return (
    <div className={styles.donut}>
      <PieChart data={SOURCES} otherTotal={70} />
    </div>
  );
}

const MANY = Array.from({ length: 15 }, (_, index) => ({
  label: index ? `campanha-${index + 1}` : 'uma-campanha-com-um-nome-bem-comprido-para-caber',
  count: 160 - index * 10,
}));

// O que o quadro não mostra: 15 itens, coluna estreita, uma fatia só e a lista ao lado.
export function RoscaLimitesSection() {
  return (
    <div className={styles.donutLimits}>
      <PieChart data={MANY} />
      <PieChart data={SOURCES.slice(0, 1)} />
      <div className={styles.narrow}>
        <PieChart data={MANY} limit={8} />
      </div>
      <PieChart data={MANY} limit={8} showLegend={false} height="240px" />
    </div>
  );
}

const BROWSERS = [
  { label: 'Chrome', count: 2000 },
  { label: 'Safari', count: 1320 },
  { label: 'Firefox', count: 640 },
  { label: 'Edge', count: 400 },
  { label: 'Samsung', count: 160 },
];

export function BarrasHorizontaisSection() {
  return (
    <div className={styles.bars}>
      <DistributionBarChart data={BROWSERS} />
    </div>
  );
}

// As alturas dos pontos dos quadros, de 0 a 20.
const RISING = [0, 4, 1, 9, 6, 13.5, 20];
const FALLING = [16.4, 9.8, 20, 6.4, 13, 3, 0];

export function MinigraficoSection({ falling = false }: { falling?: boolean }) {
  return (
    <div>
      <WebsiteSparkline values={falling ? FALLING : RISING} total={falling ? 731 : 2418} />
    </div>
  );
}

export function MinigraficoCarregandoSection() {
  return (
    <div>
      <WebsiteSparkline isLoading />
    </div>
  );
}

// Os níveis das células dos quadros, de domingo a sábado.
const toVisitors = (levels: number[][]) =>
  levels.map(hours => hours.map(level => Math.floor((level * 212) / 5)));
const WEEK = toVisitors([
  [0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 1],
  [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 2, 3, 4, 5, 5, 5, 4, 4, 3, 3, 3, 3, 3, 2],
  [1, 0, 1, 0, 0, 1, 0, 1, 1, 2, 2, 3, 4, 5, 5, 5, 4, 4, 3, 3, 3, 3, 3, 2],
  [1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 2, 3, 4, 4, 5, 5, 5, 4, 3, 3, 3, 3, 3, 2],
  [0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 3, 4, 5, 5, 5, 4, 4, 3, 3, 4, 4, 3, 2],
  [0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 2, 3, 4, 5, 5, 5, 5, 4, 3, 3, 3, 3, 3, 2],
  [0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 2, 2, 2, 2, 2, 1],
]);
const WEEK_PHONE = toVisitors([
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 4, 2, 2, 2, 1, 2, 0, 0, 0],
  [0, 1, 0, 0, 0, 0, 2, 1, 2, 2, 3, 5, 4, 4, 5, 5, 4, 4, 4, 3, 3, 3, 1, 0],
  [0, 0, 1, 0, 0, 0, 1, 2, 2, 3, 3, 3, 5, 4, 5, 5, 4, 5, 3, 3, 3, 2, 2, 1],
  [0, 0, 0, 1, 0, 0, 0, 1, 3, 3, 3, 4, 4, 4, 5, 5, 4, 4, 5, 3, 2, 2, 1, 2],
  [0, 0, 0, 0, 1, 0, 1, 1, 1, 4, 3, 4, 4, 4, 5, 4, 4, 4, 4, 4, 3, 2, 0, 1],
  [1, 0, 0, 0, 0, 1, 1, 1, 2, 3, 3, 4, 4, 4, 5, 5, 4, 3, 4, 3, 4, 2, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 1, 2, 3, 3, 3, 2, 2, 0, 1, 1, 0, 0],
]);

export function TrafegoSemanalSection() {
  return (
    <div className={styles.weekly}>
      <WeeklyGrid days={WEEK} />
      <div className={styles.weeklyTooltip}>
        <ChartTooltipCard title="Terça · 14h" value="212 visitantes" color="var(--ds-chart-1)" />
      </div>
    </div>
  );
}

export function TrafegoSemanalNoCelularSection() {
  return (
    <div className={styles.weeklyPhone}>
      <WeeklyGrid days={WEEK_PHONE} />
    </div>
  );
}

export function TrafegoSemanalCarregandoSection() {
  return (
    <div className={styles.weekly}>
      <WeeklySkeleton />
    </div>
  );
}
