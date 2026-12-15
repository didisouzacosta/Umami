import { getChartColor } from '@/lib/colors';
import { CHART_COLORS, THEME_COLORS } from '@/lib/constants';

export interface SliceItem {
  label: string;
  count: number | string;
}

export interface Slice {
  label: string;
  count: number;
  percent: number;
  isOther?: boolean;
}

/** Uma fatia por cor da paleta: a seguinte já é "Outros". */
export const MAX_SLICES: number = CHART_COLORS.light.length;
/** Na rosca de UTM são 8 (L9.3). */
export const MAX_UTM_SLICES = 8;
const SLICE_GAP = 2;

/**
 * As fatias da rosca. O que passa do limite é somado em "Outros", junto com o `otherTotal` (o que a
 * lista não trouxe), e a soma das fatias continua igual ao total.
 */
export function groupSlices(
  items: SliceItem[],
  {
    limit = MAX_SLICES,
    otherLabel,
    otherTotal = 0,
  }: { limit?: number; otherLabel: string; otherTotal?: number },
): Slice[] {
  // O banco pode devolver a contagem em texto.
  const counts = items.map(({ count }) => Number(count) || 0);
  const add = (a: number, b: number) => a + b;
  const other = counts.slice(limit).reduce(add, otherTotal);
  const total = counts.slice(0, limit).reduce(add, other);
  const getPercent = (count: number) => (total ? (count / total) * 100 : 0);

  return [
    ...items.slice(0, limit).map(({ label }, index) => ({
      label,
      count: counts[index],
      percent: getPercent(counts[index]),
    })),
    ...(other > 0
      ? [{ label: otherLabel, count: other, percent: getPercent(other), isOther: true }]
      : []),
  ];
}

/** A cor da fatia e do ponto na lista ao lado: quem está em "Outros" fica cinza. */
export function getSliceColor(theme: string, index: number, limit = MAX_SLICES): string {
  return index < limit ? getChartColor(theme, index) : THEME_COLORS[theme].other;
}

/** Uma fatia só fecha o círculo, sem o risco do vão. */
export function getSliceSpacing(counts: number[]) {
  return counts.filter(count => count > 0).length > 1 ? SLICE_GAP : 0;
}
