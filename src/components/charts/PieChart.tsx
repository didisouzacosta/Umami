import { useTheme } from '@umami/react-zen';
import { useCallback, useMemo, useState } from 'react';
import { Chart } from '@/components/charts/Chart';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { useLocale, useMessages } from '@/components/hooks';
import { getSliceColor, getSliceSpacing, groupSlices, type SliceItem } from '@/lib/slices';
import styles from './PieChart.module.css';

const CUTOUT = '70%';

interface TooltipState {
  color?: string;
  value: string;
}

export interface PieChartProps {
  data: SliceItem[];
  /** Quantas fatias têm cor própria. As seguintes são somadas em "Outros". */
  limit?: number;
  /** O que ficou fora do `data` e também entra em "Outros". */
  otherTotal?: number;
  /** Desligada quando a tela já tem a lista ao lado, com o ponto da cor (`getSliceColor`). */
  showLegend?: boolean;
  height?: string;
}

/** Rosca, conforme a L4.1. */
export function PieChart({
  data,
  limit,
  otherTotal,
  showLegend = true,
  height = '300px',
}: PieChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const { theme } = useTheme();
  const { locale } = useLocale();
  const { t, labels } = useMessages();
  const otherLabel = t(labels.other);

  const slices = useMemo(
    () =>
      groupSlices(data, { limit, otherLabel, otherTotal }).map((slice, index) => ({
        ...slice,
        color: getSliceColor(theme, slice.isOther ? Number.POSITIVE_INFINITY : index, limit),
      })),
    [data, limit, otherLabel, otherTotal, theme],
  );
  const other = slices.find(({ isOther }) => isOther);

  const chartData = useMemo(
    () => ({
      labels: slices.map(({ label }) => label),
      datasets: [
        {
          data: slices.map(({ count }) => count),
          backgroundColor: slices.map(({ color }) => color),
          borderWidth: 0,
        },
      ],
    }),
    [slices],
  );
  const chartOptions: any = useMemo(
    () => ({
      cutout: CUTOUT,
      spacing: getSliceSpacing(
        slices.map(({ label, count }) => (hidden.has(String(label)) ? 0 : count)),
      ),
      datasets: { doughnut: { spacingMode: 'parallel' } },
    }),
    [slices, hidden],
  );

  const handleTooltip = useCallback(({ tooltip }: { tooltip: any }) => {
    const { opacity, labelColors, title, dataPoints } = tooltip;

    setTooltip(
      opacity
        ? {
            color: labelColors?.[0]?.backgroundColor,
            value: `${title}: ${dataPoints[0].raw}`,
          }
        : null,
    );
  }, []);

  const toggle = (label: string) =>
    setHidden(prev => {
      const next = new Set(prev);
      if (!next.delete(label)) next.add(label);
      return next;
    });

  const chart = (
    <Chart
      type="doughnut"
      chartData={chartData}
      chartOptions={chartOptions}
      hiddenLabels={hidden}
      showLegend={false}
      onTooltip={handleTooltip}
      height={showLegend ? '100%' : height}
    />
  );

  return (
    <>
      {showLegend ? (
        <div className={styles.root}>
          <div className={styles.withLegend}>
            <div className={styles.donut}>{chart}</div>
            <div className={styles.legend}>
              {slices.map(({ label, count, percent, color }, index) => (
                <button
                  key={`${label}${index}`}
                  type="button"
                  className={styles.item}
                  aria-pressed={!hidden.has(String(label))}
                  title={label}
                  onClick={() => toggle(String(label))}
                >
                  <span className={styles.dot} style={{ backgroundColor: color }} />
                  <span className={styles.label}>{label}</span>
                  <span>{count.toLocaleString(locale)}</span>
                  <span className={styles.percent}>{Math.round(percent)}%</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {chart}
          {other && (
            <div className={styles.other}>
              {other.label}: {other.count.toLocaleString(locale)}
            </div>
          )}
        </div>
      )}
      {tooltip && <ChartTooltip {...tooltip} />}
    </>
  );
}
