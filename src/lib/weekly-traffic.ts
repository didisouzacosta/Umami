import { format, type Locale } from 'date-fns';
import { clamp } from '@/lib/colors';
import { getDayOfWeekAsDate } from '@/lib/date';

/** De 0, sem visitas, a 5, o accent cheio. */
export const WEEKLY_LEVELS = 6;

export function getWeeklyMax(days?: number[][]) {
  return Math.max(0, ...(days ?? []).flat());
}

/** Cinco faixas iguais até o maior valor. Qualquer visita já sai do nível 0. */
export function getWeeklyLevel(count: number, max: number) {
  if (!(count > 0) || !(max > 0)) return 0;

  const top = WEEKLY_LEVELS - 1;

  return clamp(Math.ceil((count * top) / max), 1, top);
}

export function getWeekdayOrder(weekStartsOn = 0) {
  return Array.from({ length: 7 }, (_, index) => (weekStartsOn + index) % 7);
}

/** O idioma já vem com o formato de hora das preferências (`getDateLocale`). */
export function formatHour(hour: number, locale: Locale) {
  const uses12Hours = locale.formatLong.time({ width: 'short' }).includes('a');

  return uses12Hours ? format(new Date(2026, 0, 1, hour), 'haaa', { locale }) : `${hour}h`;
}

/** O título do tooltip: "Terça-feira · 14h". */
export function formatWeeklyCell(day: number, hour: number, locale: Locale) {
  const weekday = format(getDayOfWeekAsDate(day), 'EEEE', { locale });

  return `${weekday.charAt(0).toLocaleUpperCase(locale.code)}${weekday.slice(1)} · ${formatHour(hour, locale)}`;
}
