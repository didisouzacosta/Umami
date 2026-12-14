import { useTheme } from '@umami/react-zen';
import { ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { DistributionBarChart } from '@/components/charts/DistributionBarChart';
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
