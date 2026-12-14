import { Button, Icon, ToggleGroup, ToggleGroupItem, useTheme } from '@umami/react-zen';
import { ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { DistributionBarChart } from '@/components/charts/DistributionBarChart';
import { MessageSquareText } from '@/components/icons';
import { PageviewsChart } from '@/components/metrics/PageviewsChart';
import { getChartColor } from '@/lib/colors';
import { CHART_COLORS } from '@/lib/constants';
import styles from './galeria.module.css';

const NAMES = [
  'violeta',
  'laranja',
  'azul',
  'amarelo',
  'verde-água',
  'âmbar',
  'magenta',
  'verde',
  'ciano',
  'vermelho',
  'roxo',
  'lima',
];

export function PaletaSection() {
  return (
    <div className={styles.palette}>
      {NAMES.map((name, index) => (
        <div key={name}>
          <div
            className={styles.swatch}
            style={{ backgroundColor: `var(--ds-chart-${index + 1})` }}
          />
          <div className={styles.swatchToken}>chart-{index + 1}</div>
          <div className={styles.swatchName}>{name}</div>
          <code className={styles.swatchHex}>
            {CHART_COLORS.light[index]}
            <br />
            {CHART_COLORS.dark[index]}
          </code>
        </div>
      ))}
    </div>
  );
}

const TOOLTIPS = [
  { title: 'Quinta, 11 de dezembro · 17h', value: '198 visitantes' },
  { title: 'Brasil', value: '1.204 visitantes' },
  { title: 'Terça · 14h', value: '38 visitantes' },
];

export function TooltipSection() {
  return (
    <div className={styles.tooltips}>
      {TOOLTIPS.map(tooltip => (
        <ChartTooltipCard key={tooltip.title} {...tooltip} color="var(--ds-chart-1)" />
      ))}
    </div>
  );
}

// 13 séries: a última é cinza. O gráfico lê a paleta do tema, e trocar o tema troca as cores.
const SERIES = Array.from({ length: 13 }, (_, index) => ({
  label: `Série ${index + 1}`,
  values: [13 - index, 6 + (index % 4)],
}));

export function SeriesSection() {
  const { theme } = useTheme();

  return (
    <div className={styles.series}>
      <DistributionBarChart
        labels={['Chrome', 'Safari']}
        datasets={SERIES}
        stacked
        height="160px"
      />
      <ChartTooltipCard value="Outros: 70" color={getChartColor(theme, 12)} />
      <ChartTooltipCard
        title="/blog/um-endereco-bem-comprido-sem-espaco-nenhum-para-quebrar-a-linha"
        value="1.204 visitantes"
        color={getChartColor(theme, 1)}
      />
    </div>
  );
}

const DAY = '2026-12-11';
const hour = (index: number) => `${DAY} ${String(index).padStart(2, '0')}:00:00`;
const toSeries = (values: number[], getDate: (index: number) => string) =>
  values.map((y, index) => ({ x: getDate(index), y }));

// Os valores dos quadros da L4.1.
const HOURLY_VIEWS = [
  120, 95, 70, 52, 40, 38, 55, 90, 150, 210, 260, 290, 310, 300, 280, 295, 320, 340, 330, 300, 260,
  220, 180, 140,
];
const HOURLY_VISITORS = [
  70, 55, 41, 30, 22, 22, 32, 52, 87, 122, 151, 168, 180, 174, 163, 171, 186, 198, 191, 174, 151,
  128, 104, 81,
];
const HOURLY = {
  pageviews: toSeries(HOURLY_VIEWS, hour),
  sessions: toSeries(HOURLY_VISITORS, hour),
};
const NOTES = [{ id: 'nota', date: new Date(`${DAY}T09:00:00`), label: 'Campanha de Natal no ar' }];
const renderHour = (_label: string, index: number, values: any[]) =>
  `${String(new Date(values[index].value).getHours()).padStart(2, '0')}h`;

export function GraficoPrincipalSection() {
  return (
    <div className={styles.chartCard}>
      <PageviewsChart
        data={HOURLY}
        unit="hour"
        minDate={new Date(`${DAY}T00:00:00`)}
        maxDate={new Date(`${DAY}T23:00:00`)}
        height="352px"
        renderXLabel={renderHour}
        annotations={NOTES}
        legendActions={
          <>
            <ToggleGroup defaultValue={['hour']}>
              <ToggleGroupItem id="hour">Hora</ToggleGroupItem>
              <ToggleGroupItem id="day">Dia</ToggleGroupItem>
            </ToggleGroup>
            <Button variant="quiet">
              <Icon>
                <MessageSquareText />
              </Icon>
              Notas
            </Button>
          </>
        }
      />
      <div className={styles.chartTooltip}>
        <ChartTooltipCard {...TOOLTIPS[0]} color="var(--ds-chart-1)" />
      </div>
    </div>
  );
}

// De segunda a domingo.
const weekday = (index: number) => `2026-12-${String(index + 7).padStart(2, '0')} 00:00:00`;
const WEEK = {
  minDate: new Date('2026-12-07T00:00:00'),
  maxDate: new Date('2026-12-13T00:00:00'),
};
const COMPARED = {
  pageviews: toSeries([210, 260, 240, 300, 280, 180, 150], weekday),
  sessions: toSeries([122, 150, 140, 174, 162, 104, 88], weekday),
  compare: {
    pageviews: toSeries([190, 230, 250, 260, 240, 200, 170], weekday),
    sessions: toSeries([114, 138, 150, 156, 144, 120, 102], weekday),
  },
};
const renderWeekday = (_label: string, index: number, values: any[]) =>
  ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(values[index].value).getDay()];

export function ComparacaoSection() {
  return (
    <div className={styles.comparison}>
      <PageviewsChart
        {...WEEK}
        data={COMPARED}
        unit="day"
        height="232px"
        renderXLabel={renderWeekday}
      />
    </div>
  );
}

const EMPTY = { pageviews: [], sessions: [] };

// O terceiro estado do quadro, "Recarregando", é da barra de atualizando (E0.6.4).
export function EstadosDoGraficoSection() {
  const props = {
    unit: 'hour',
    minDate: new Date(`${DAY}T00:00:00`),
    maxDate: new Date(`${DAY}T07:00:00`),
    height: '206px',
    renderXLabel: renderHour,
  };

  return (
    <div className={styles.chartStates}>
      <div className={styles.chartCard}>
        <PageviewsChart {...props} data={EMPTY} isLoading />
      </div>
      <div className={styles.chartCard}>
        <PageviewsChart {...props} data={EMPTY} />
      </div>
    </div>
  );
}
