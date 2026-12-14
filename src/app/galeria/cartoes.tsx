import { Button, Icon } from '@umami/react-zen';
import { useState } from 'react';
import { Badge } from '@/components/common/Badge';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import { ListSkeleton, MetricsSkeleton } from '@/components/ds/Skeleton';
import { Menu } from '@/components/icons';
import { ChangeLabel } from '@/components/metrics/ChangeLabel';
import { ListTable } from '@/components/metrics/ListTable';
import { MetricCard, MetricChange } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';
import { formatShortTime } from '@/lib/format';
import styles from './galeria.module.css';

const CHANGES = [
  { value: 1, label: '12,4%' },
  { value: -1, label: '8,1%' },
  { value: 1, label: '5,3%', reverseColors: true },
  { value: -1, label: '2,0%', reverseColors: true },
  { value: 0, label: '0%' },
];

export function VariacaoSection() {
  return (
    <div className={styles.badges}>
      {CHANGES.map(({ label, ...props }) => (
        <ChangeLabel key={label} {...props}>
          {label}
        </ChangeLabel>
      ))}
    </div>
  );
}

const tools = (
  <Button size="icon-sm" variant="outline" aria-label="Ferramenta">
    <Icon>
      <Menu />
    </Icon>
  </Button>
);

export function CartaoSection() {
  return (
    <div className={styles.panels}>
      <Panel
        title="Páginas"
        description="As páginas mais vistas no período."
        toolbar={tools}
        allowFullscreen
      >
        <div className={styles.content}>Conteúdo</div>
      </Panel>
      <Panel title="Origens" toolbar={tools} allowFullscreen>
        <div className={styles.content}>Conteúdo</div>
      </Panel>
      <Panel title="Tráfego semanal">
        <div className={styles.content}>Conteúdo</div>
      </Panel>
    </div>
  );
}

const format = (n: number) => Math.round(n).toLocaleString('pt-BR');
const formatDuration = (n: number) => formatShortTime(Math.round(n), ['m', 's'], ' ');
const PAGES = [
  { label: '/precos', count: 812, percent: 62 },
  { label: '/recursos', count: 318, percent: 24 },
  { label: '/blog', count: 183, percent: 14 },
];

// A variação vai no rodapé para mostrar a casa decimal do quadro: o cartão arredonda para inteiro.
const metric = {
  label: 'Visitantes',
  value: 14184,
  formatValue: format,
  tooltip: 'Pessoas diferentes no período.',
  footer: <ChangeLabel value={1}>12,4%</ChangeLabel>,
};

export function MetricaSection() {
  return (
    <div className={styles.metrics}>
      <MetricCard {...metric} />
      <div data-state="hover">
        <MetricCard {...metric} onClick={() => {}} />
      </div>
      <div>
        <MetricCard {...metric} onClick={() => {}} selected />
      </div>
      <div data-state="focus">
        <MetricCard {...metric} onClick={() => {}} />
      </div>
    </div>
  );
}

// A variação com a casa decimal do quadro: o cartão arredonda para inteiro.
const SUMMARY = [
  { label: 'Visitantes', value: 14184, change: 1, percent: '12,4%' },
  { label: 'Visitas', value: 18730, change: 1, percent: '8,1%' },
  { label: 'Visualizações', value: 52416, change: 1, percent: '15,0%' },
  {
    label: 'Taxa de rejeição',
    value: 41,
    formatValue: (n: number) => `${Math.round(n)}%`,
    change: -1,
    percent: '3,2%',
    reverseColors: true,
  },
  {
    label: 'Duração da visita',
    value: 168,
    formatValue: formatDuration,
    change: -1,
    percent: '6,0%',
  },
];
const ALL_TIME = [214902, 281377, 790215, 43, 151];

function ComparedCards() {
  return SUMMARY.map(({ label, value, formatValue = format, change, percent, reverseColors }) => (
    <MetricCard
      key={label}
      label={label}
      value={value}
      formatValue={formatValue}
      footer={
        <MetricChange label="vs. período anterior">
          <ChangeLabel value={change} reverseColors={reverseColors}>
            {percent}
          </ChangeLabel>
        </MetricChange>
      }
    />
  ));
}

export function BarraDeMetricasSection() {
  return (
    <div className={styles.metricsBar}>
      <MetricsBar>
        <ComparedCards />
      </MetricsBar>
    </div>
  );
}

export function BarraSemComparacaoSection() {
  return (
    <div className={styles.metricsBar}>
      <MetricsBar>
        {SUMMARY.map(({ label, formatValue = format }, index) => (
          <MetricCard key={label} label={label} value={ALL_TIME[index]} formatValue={formatValue} />
        ))}
      </MetricsBar>
    </div>
  );
}

const VITALS = [
  { label: 'LCP', value: 2.1, formatValue: () => '2,1 s', variant: 'good', status: 'Bom' },
  { label: 'INP', value: 180, formatValue: () => '180 ms', variant: 'good', status: 'Bom' },
  {
    label: 'CLS',
    value: 0.12,
    formatValue: () => '0,12',
    variant: 'warning',
    status: 'Precisa melhorar',
  },
  { label: 'FCP', value: 1.6, formatValue: () => '1,6 s', variant: 'good', status: 'Bom' },
  {
    label: 'TTFB',
    value: 0.9,
    formatValue: () => '0,9 s',
    variant: 'warning',
    status: 'Precisa melhorar',
  },
] as const;

export function BarraComSelecaoSection() {
  const [selected, setSelected] = useState('LCP');

  return (
    <div className={styles.metricsBar}>
      <MetricsBar>
        {VITALS.map(({ variant, status, ...item }) => (
          <MetricCard
            key={item.label}
            {...item}
            onClick={() => setSelected(item.label)}
            selected={selected === item.label}
            footer={<Badge variant={variant}>{status}</Badge>}
          />
        ))}
      </MetricsBar>
    </div>
  );
}

export function BarraCarregandoSection() {
  return (
    <div className={styles.metricsBar}>
      <MetricsSkeleton count={5} change />
    </div>
  );
}

export function BarraAtualizandoSection() {
  return (
    <div className={styles.metricsBar}>
      <LoadingPanel data={SUMMARY} isFetching>
        <MetricsBar>
          <ComparedCards />
        </MetricsBar>
      </LoadingPanel>
    </div>
  );
}

export function BarraNoCelularSection() {
  return (
    <div className={styles.metricsBarPhone}>
      <MetricsBar>
        <ComparedCards />
      </MetricsBar>
    </div>
  );
}

// Sem quadro próprio: a barra no topo de um cartão com lista, e o painel ao vivo em cada estado.
export function AtualizandoSection() {
  const [state, setState] = useState<'data' | 'refresh' | 'first' | 'error'>('refresh');

  return (
    <div className={styles.empties}>
      <Panel title="Páginas">
        <LoadingPanel
          data={state === 'first' ? undefined : PAGES}
          isLoading={state === 'first'}
          isFetching={state === 'refresh'}
          error={state === 'error'}
          skeleton={<ListSkeleton rows={3} />}
        >
          <ListTable title="Página" metric="Visitantes" data={PAGES} />
        </LoadingPanel>
      </Panel>
      <div>
        {(['data', 'refresh', 'first', 'error'] as const).map(value => (
          <Button key={value} variant="outline" onPress={() => setState(value)}>
            {value}
          </Button>
        ))}
      </div>
    </div>
  );
}
