import { Button, Icon } from '@umami/react-zen';
import { Panel } from '@/components/common/Panel';
import { Menu } from '@/components/icons';
import { ChangeLabel } from '@/components/metrics/ChangeLabel';
import { MetricCard } from '@/components/metrics/MetricCard';
import { MetricsBar } from '@/components/metrics/MetricsBar';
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

const SUMMARY = [
  { label: 'Visitantes', value: 14184, change: 1560 },
  { label: 'Visitas', value: 18730, change: 1400 },
  { label: 'Visualizações', value: 52416, change: 6830 },
  { label: 'Taxa de rejeição', value: 41, change: -2, reverseColors: true },
  { label: 'Duração da visita', value: 168, change: 0 },
];

export function BarraDeMetricasSection() {
  return (
    <div className={styles.bars}>
      <MetricsBar>
        {SUMMARY.map(item => (
          <MetricCard key={item.label} {...item} formatValue={format} showChange />
        ))}
      </MetricsBar>
      <MetricsBar>
        {SUMMARY.map((item, index) => (
          <MetricCard
            key={item.label}
            {...item}
            formatValue={format}
            onClick={() => {}}
            selected={index === 0}
          />
        ))}
      </MetricsBar>
    </div>
  );
}
