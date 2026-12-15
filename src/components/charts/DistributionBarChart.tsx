'use client';
import { useTheme } from '@umami/react-zen';
import { memo, useCallback, useMemo, useState } from 'react';
import { Chart } from '@/components/charts/Chart';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { BAR_RADIUS, renderNumberLabels, TICK_FONT, TICK_PADDING } from '@/lib/charts';
import { getChartColor, getThemeColors } from '@/lib/colors';
import { formatLongNumber } from '@/lib/format';
import {
  fitLabel,
  getHorizontalBarsHeight,
  HORIZONTAL_BAR_SIZE,
  VALUE_AXIS_HEIGHT,
} from '@/lib/horizontal-bars';

// Largura mínima dos nomes, para as barras de dois gráficos começarem juntas; a máxima é uma fatia
// do gráfico, para sobrar barra no celular.
const LABEL_AXIS_WIDTH = 80;
const LABEL_MAX_SHARE = 0.4;
const VALUE_TICK_SPACING = 96;

interface DistributionDatum {
  label: string;
  count: number;
}

interface DistributionDataset {
  label: string;
  values: number[];
}

interface TooltipState {
  title: string;
  color?: string;
  value: string;
}

export interface DistributionBarChartProps {
  data?: DistributionDatum[];
  labels?: string[];
  datasets?: DistributionDataset[];
  stacked?: boolean;
}

/** Barras horizontais, conforme a L4.1. A altura segue a quantidade de linhas. */
function DistributionBarChartComponent({
  data,
  labels,
  datasets,
  stacked = false,
}: DistributionBarChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const { theme } = useTheme();
  const { colors } = useMemo(() => getThemeColors(theme), [theme]);

  const chartData = useMemo(() => {
    const series =
      datasets?.length && labels?.length
        ? datasets
        : [{ label: '', values: (data || []).map(item => item.count) }];

    return {
      labels: datasets?.length && labels?.length ? labels : (data || []).map(item => item.label),
      datasets: series.map((dataset, index) => ({
        label: dataset.label,
        data: dataset.values,
        backgroundColor: getChartColor(theme, index),
        borderWidth: 0,
      })),
    };
  }, [data, labels, datasets, theme]);

  const chartOptions: any = useMemo(
    () => ({
      indexAxis: 'y',
      datasets: {
        bar: {
          barThickness: HORIZONTAL_BAR_SIZE,
          borderRadius: BAR_RADIUS,
        },
      },
      scales: {
        x: {
          type: 'linear',
          min: 0,
          beginAtZero: true,
          stacked,
          // Altura fixa: o Chart.js soma o recuo dos rótulos também por fora, e as barras encolheriam.
          afterFit: (scale: { height: number }) => {
            scale.height = VALUE_AXIS_HEIGHT;
          },
          grid: { display: false, drawTicks: false },
          border: { display: false },
          ticks: {
            color: colors.chart.text,
            font: TICK_FONT,
            padding: TICK_PADDING,
            maxRotation: 0,
            maxTicksLimit: ({ chart }: { chart: { width: number } }) =>
              Math.max(3, Math.floor(chart.width / VALUE_TICK_SPACING)),
            callback: renderNumberLabels,
          },
        },
        y: {
          type: 'category',
          stacked,
          afterFit: (scale: { width: number; paddingTop: number; paddingBottom: number }) => {
            scale.width = Math.max(scale.width - TICK_PADDING, LABEL_AXIS_WIDTH);
            // O nome cabe na faixa da barra: sem folga em cima e embaixo.
            scale.paddingTop = 0;
            scale.paddingBottom = 0;
          },
          grid: { display: false, drawTicks: false },
          border: { display: false },
          ticks: {
            color: colors.chart.text,
            font: TICK_FONT,
            padding: TICK_PADDING,
            autoSkip: false,
            crossAlign: 'far',
            callback(this: any, index: number) {
              const { ctx, width } = this.chart;

              ctx.save();
              ctx.font = `${TICK_FONT.size}px ${this.chart.options.font.family}`;
              const label = fitLabel(
                String(chartData.labels[index] ?? ''),
                width * LABEL_MAX_SHARE,
                text => ctx.measureText(text).width,
              );
              ctx.restore();

              return label;
            },
          },
        },
      },
    }),
    [chartData.labels, colors, stacked],
  );

  const handleTooltip = useCallback(({ tooltip }: { tooltip: any }) => {
    const { opacity, labelColors, dataPoints } = tooltip;
    const point = dataPoints?.[0];
    const nextTooltip = opacity
      ? {
          title: String(point?.label ?? ''),
          color: labelColors?.[0]?.backgroundColor,
          value: `${formatLongNumber(Number(point?.raw ?? 0))}${
            point?.dataset?.label ? ` ${point.dataset.label}` : ''
          }`,
        }
      : null;

    setTooltip(prev => {
      if (
        prev?.title === nextTooltip?.title &&
        prev?.color === nextTooltip?.color &&
        prev?.value === nextTooltip?.value
      ) {
        return prev;
      }

      return nextTooltip;
    });
  }, []);

  return (
    <>
      <Chart
        type="bar"
        chartData={chartData}
        chartOptions={chartOptions}
        onTooltip={handleTooltip}
        height={`${getHorizontalBarsHeight(chartData.labels.length)}px`}
      />
      {tooltip && <ChartTooltip {...tooltip} />}
    </>
  );
}

export const DistributionBarChart = memo(DistributionBarChartComponent);

DistributionBarChart.displayName = 'DistributionBarChart';
