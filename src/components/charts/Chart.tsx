import { Box, type BoxProps } from '@umami/react-zen';
import ChartJS, { type ChartData, type ChartOptions, type UpdateMode } from 'chart.js/auto';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  type AnnotationMarker,
  type ChartAnnotation,
  ChartAnnotationMarkers,
} from '@/components/charts/ChartAnnotationMarkers';
import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { Legend, type LegendEntry } from '@/components/metrics/Legend';
import {
  getAnimationOptions,
  getChartBucketIndex,
  getLegendMarker,
  isSeriesHidden,
} from '@/lib/charts';
import { DEFAULT_ANIMATION_DURATION } from '@/lib/constants';
import styles from './Chart.module.css';

ChartJS.defaults.font.family = 'Inter';

// Nestes, cada item da legenda é uma fatia, e não uma série.
const SLICE_TYPES = ['pie', 'doughnut', 'polarArea'];

export interface ChartProps extends BoxProps {
  type?: 'bar' | 'bubble' | 'doughnut' | 'pie' | 'line' | 'polarArea' | 'radar' | 'scatter';
  chartData?: ChartData<any, any, unknown> & { focusLabel?: string };
  chartOptions?: ChartOptions;
  updateMode?: UpdateMode;
  animationDuration?: number;
  onTooltip?: (model: any) => void;
  hiddenLabels?: Set<string>;
  onLegendClick?: (label: string, willBeHidden: boolean) => void;
  /** Sem a legenda, quando a tela já nomeia as séries. */
  showLegend?: boolean;
  /** Controles à direita da legenda. */
  legendActions?: ReactNode;
  /** No lugar das barras, com o cabeçalho mantido: carregando ou sem dados. */
  placeholder?: ReactNode;
  annotations?: ChartAnnotation[];
  onAnnotationClick?: (annotations: ChartAnnotation[]) => void;
  onAnnotationMoreClick?: (annotations: ChartAnnotation[]) => void;
}

function getLegendEntries(chart: ChartJS): LegendEntry[] {
  return (
    (chart.legend?.legendItems ?? [])
      .filter(({ text }) => text)
      // O Chart.js devolve as séries na ordem de desenho; a legenda segue a dos dados.
      .sort((a, b) => (a.datasetIndex ?? 0) - (b.datasetIndex ?? 0))
      .map(item => ({
        label: String(item.text),
        hidden: !!item.hidden,
        ...getLegendMarker(item, chart.getDatasetMeta(item.datasetIndex ?? 0).type),
      }))
  );
}

function isSameMarkers(a: AnnotationMarker[], b: AnnotationMarker[]) {
  return (
    a.length === b.length &&
    a.every(
      (m, i) =>
        m.x === b[i].x &&
        m.y === b[i].y &&
        m.annotations.length === b[i].annotations.length &&
        m.annotations.every((annotation, j) => annotation === b[i].annotations[j]),
    )
  );
}

export function Chart({
  type,
  chartData,
  animationDuration = DEFAULT_ANIMATION_DURATION,
  updateMode,
  onTooltip,
  chartOptions,
  hiddenLabels,
  onLegendClick,
  showLegend = true,
  legendActions,
  placeholder,
  annotations,
  onAnnotationClick,
  onAnnotationMoreClick,
  ...props
}: ChartProps) {
  const canvas = useRef(null);
  const chart = useRef(null);
  const reducedMotion = useReducedMotion();
  const [legend, setLegend] = useState<LegendEntry[]>([]);
  // Guardado pelo nome: novos dados e a troca de tema recriam as séries.
  const [ownHidden, setOwnHidden] = useState<Set<string>>(() => new Set());
  const hidden = hiddenLabels ?? ownHidden;
  const [markers, setMarkers] = useState<AnnotationMarker[]>([]);
  const annotationsRef = useRef<ChartAnnotation[]>(annotations);
  annotationsRef.current = annotations;

  // Computes pixel positions for annotation markers whenever the chart lays out (update / resize)
  const annotationPlugin = useMemo(
    () => ({
      id: 'annotationMarkers',
      afterLayout: (instance: any) => {
        const list = annotationsRef.current;
        const { chartArea, scales } = instance;

        if (!list?.length || !chartArea || !scales?.x) {
          setMarkers(prev => (prev.length ? [] : prev));
          return;
        }

        // Group annotations that land on the same pixel column into a single marker
        const groups = new Map<number, AnnotationMarker>();

        for (const annotation of list) {
          const markerDate = annotation.markerDate || annotation.date;
          const bucketIndex = getChartBucketIndex(
            instance.data.datasets[0]?.data || [],
            markerDate,
          );
          const bucket = instance.getDatasetMeta(0)?.data[bucketIndex];
          const x = Math.round(bucket?.x ?? scales.x.getPixelForValue(markerDate.getTime()));

          if (!Number.isFinite(x) || x < chartArea.left || x > chartArea.right) {
            continue;
          }

          const group = groups.get(x);

          if (group) {
            group.annotations.push(annotation);
          } else {
            groups.set(x, { annotations: [annotation], x, y: chartArea.bottom });
          }
        }

        const next = [...groups.values()];

        setMarkers(prev => (isSameMarkers(prev, next) ? prev : next));
      },
    }),
    [],
  );

  const options = useMemo(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      ...getAnimationOptions(animationDuration, reducedMotion),
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: false,
          intersect: true,
          external: onTooltip,
        },
      },
      ...chartOptions,
    };
  }, [chartOptions, animationDuration, reducedMotion]);

  const handleLegendClick = (label: string) => {
    if (onLegendClick) {
      onLegendClick(label, !hidden.has(label));
      return;
    }

    setOwnHidden(prev => {
      const next = new Set(prev);
      if (!next.delete(label)) next.add(label);
      return next;
    });
  };

  // Create chart
  useEffect(() => {
    if (canvas.current) {
      chart.current = new ChartJS(canvas.current, {
        type,
        data: chartData,
        options,
        plugins: [annotationPlugin],
      });

      setLegend(getLegendEntries(chart.current));
    }

    return () => {
      chart.current?.destroy();
    };
  }, []);

  // Update chart
  useEffect(() => {
    if (chart.current && chartData) {
      // Replace labels and datasets *in-place*
      chart.current.data.labels = chartData.labels;
      chart.current.data.datasets = chartData.datasets;

      if (SLICE_TYPES.includes(type)) {
        chartData.labels?.forEach((label: any, index: number) => {
          if (chart.current.getDataVisibility(index) === hidden.has(String(label))) {
            chart.current.toggleDataVisibility(index);
          }
        });
      } else {
        for (const dataset of chart.current.data.datasets) {
          dataset.hidden = isSeriesHidden(dataset.label, hidden, chartData.focusLabel);
        }
      }

      chart.current.options = options;

      chart.current.update(updateMode);

      setLegend(getLegendEntries(chart.current));
    }
  }, [chartData, options, updateMode, hidden]);

  // Re-run layout when annotations change so marker positions are recalculated
  useEffect(() => {
    chart.current?.update('none');
  }, [annotations]);

  return (
    <div className={styles.chart}>
      {((showLegend && legend.length > 0) || legendActions) && (
        <div className={styles.header}>
          {showLegend && <Legend items={legend} onClick={handleLegendClick} />}
          {legendActions && <div className={styles.actions}>{legendActions}</div>}
        </div>
      )}
      <Box {...props}>
        <div className={styles.plot}>
          <div className={styles.canvas} data-hidden={placeholder ? '' : undefined}>
            <canvas ref={canvas} />
            {markers.length > 0 && (
              <ChartAnnotationMarkers
                markers={markers}
                onClick={onAnnotationClick}
                onMoreClick={onAnnotationMoreClick}
              />
            )}
          </div>
          {placeholder && <div className={styles.placeholder}>{placeholder}</div>}
        </div>
      </Box>
    </div>
  );
}
