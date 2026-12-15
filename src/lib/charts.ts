import { formatDate } from '@/lib/date';
import { formatLongNumber } from '@/lib/format';

// Medidas do quadro da L4.1. O canvas não lê as variáveis do CSS: o texto é o `caption` (12/16).
export const TICK_FONT = { size: 12, lineHeight: '16px' };
export const TICK_PADDING = 8;
export const BAR_RADIUS = 4;

export function renderNumberLabels(label: string) {
  return +label > 1000 ? formatLongNumber(+label) : label;
}

export function renderDateLabels(unit: string, locale: string) {
  return (label: string, index: number, values: any[]) => {
    const d = new Date(values[index].value);

    switch (unit) {
      case 'minute':
      case 'hour':
        return formatDate(d, 'p', locale);
      case 'day':
        return formatDate(d, 'PP', locale).replace(/\W*20\d{2}\W*/, ''); // Remove year
      case 'month':
        return formatDate(d, 'MMM', locale);
      case 'year':
        return formatDate(d, 'yyyy', locale);
      default:
        return label;
    }
  };
}

export function getChartBucketIndex(data: any[], date: Date) {
  let index = -1;

  for (let i = 0; i < data.length; i++) {
    const timestamp = new Date(data[i]?.x ?? data[i]).getTime();

    if (!Number.isFinite(timestamp)) continue;
    if (timestamp > date.getTime()) break;

    index = i;
  }

  return index;
}

/** Unidades que o período oferece, da menor para a maior. Sem escolha, devolve null. */
const UNIT_CONFIG = new Map([
  ['0week', { units: ['hour', 'day'], defaultUnit: 'day' }],
  ['7day', { units: ['hour', 'day'], defaultUnit: 'day' }],
  ['0month', { units: ['hour', 'day'], defaultUnit: 'day' }],
  ['30day', { units: ['hour', 'day'], defaultUnit: 'day' }],
  ['90day', { units: ['day', 'month'], defaultUnit: 'day' }],
  ['6month', { units: ['day', 'month'], defaultUnit: 'month' }],
]);

export function getUnitConfig(dateRange: string | undefined) {
  return UNIT_CONFIG.get(dateRange) ?? null;
}

/** O período anterior: curva suave e tracejada, sem pontos. O toque no traço ainda abre a dica. */
export function getCompareStyle(color: string) {
  return {
    type: 'line',
    borderColor: color,
    backgroundColor: color,
    borderWidth: 2,
    borderDash: [6, 4],
    borderCapStyle: 'round',
    cubicInterpolationMode: 'monotone',
    pointRadius: 0,
    pointHoverRadius: 0,
    pointHitRadius: 4,
  };
}

/** O Chart.js não confere `prefers-reduced-motion`: sem movimento, entrada e hover não animam. */
export function getAnimationOptions(duration: number, reducedMotion: boolean) {
  return reducedMotion
    ? { animation: { duration: 0 }, transitions: { active: { animation: { duration: 0 } } } }
    : { animation: { duration } };
}

/** A legenda manda; com uma série em foco, as outras também somem. */
export function isSeriesHidden(label: string, hidden?: Set<string>, focusLabel?: string) {
  return !!hidden?.has(label) || (!!focusLabel && label !== focusLabel);
}

export function getLegendMarker(
  { fillStyle, strokeStyle, lineDash }: { fillStyle?: any; strokeStyle?: any; lineDash?: number[] },
  type: string,
) {
  return {
    // A área da linha pode ser transparente ou um gradiente.
    color: type === 'line' ? strokeStyle : fillStyle,
    dashed: !!lineDash?.length,
  };
}

const VALUE_TICK_SPACING = 70;

/** Poucas linhas de grade: uma a cada 70 px, com pelo menos três. */
export function getValueTickLimit(chartHeight: number) {
  return Math.max(3, Math.floor(chartHeight / VALUE_TICK_SPACING));
}

export function hasChartValues(...series: ({ y?: number | string }[] | null | undefined)[]) {
  return series.some(data => data?.some(({ y }) => Number(y) > 0));
}
