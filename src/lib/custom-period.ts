// Regras do período personalizado (E0.6.6): o que está escolhido no calendário, se pode ser aplicado,
// o valor gravado (`range:início:fim`) e os textos. A tela é o `DatePickerForm`.
import {
  differenceInCalendarDays,
  endOfDay,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  min,
  startOfDay,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { getDateRangeValue } from '@/lib/date';
import { getDateLocale } from '@/lib/lang';
import { getPeriodLabel } from '@/lib/period';

export type PeriodMode = 'day' | 'range';

export interface PeriodSelection {
  mode: PeriodMode;
  /** O dia de "Apenas um dia". */
  date?: Date;
  /** O intervalo de "Período". Depois do primeiro clique, ainda não há fim. */
  startDate?: Date;
  endDate?: Date;
}

/** O que aparece escolhido ao abrir. Sem data válida, vale hoje. */
export function getInitialSelection(
  startDate: Date | undefined,
  endDate: Date | undefined,
  today: Date,
): PeriodSelection {
  const isSingleDay = isValid(startDate) && isValid(endDate) && isSameDay(startDate, endDate);
  const start = isValid(startDate) ? startDate : today;

  return {
    mode: isSingleDay ? 'day' : 'range',
    date: start,
    startDate: start,
    endDate: isValid(endDate) ? endDate : today,
  };
}

/** Do começo do primeiro dia ao fim do último, ou `null` se não há período válido. */
export function getSelectedPeriod({ mode, date, startDate, endDate }: PeriodSelection) {
  const start = mode === 'day' ? date : startDate;
  const end = mode === 'day' ? date : (endDate ?? startDate);

  if (!isValid(start) || !isValid(end) || isAfter(start, end)) {
    return null;
  }

  return { startDate: startOfDay(start), endDate: endOfDay(end) };
}

/** Se o botão Aplicar funciona. Os limites contam o dia inteiro. */
export function canApplyPeriod(
  selection: PeriodSelection,
  { minDate, maxDate }: { minDate?: Date; maxDate?: Date } = {},
) {
  const period = getSelectedPeriod(selection);

  return (
    !!period &&
    !(minDate && isBefore(period.startDate, startOfDay(minDate))) &&
    !(maxDate && isAfter(startOfDay(period.endDate), startOfDay(maxDate)))
  );
}

export function getPeriodValue(selection: PeriodSelection) {
  const period = getSelectedPeriod(selection);

  return period ? getDateRangeValue(period.startDate, period.endDate) : undefined;
}

/** Quantos dias o período tem, contando o primeiro e o último. */
export function getPeriodDays(startDate: Date, endDate: Date) {
  return differenceInCalendarDays(endDate, startDate) + 1;
}

/** O primeiro mês à mostra: o fim do período fica no último mês, sem passar de hoje. */
export function getCalendarMonth(endDate: Date | undefined, today: Date, months: number) {
  const last = isValid(endDate) ? min([endDate, today]) : today;

  return subMonths(startOfMonth(last), months - 1);
}

/* ---- Textos: idioma, calendário e algarismos das outras datas do painel ---- */

/** "Dezembro de 2026", "December 2026". O georgiano não tem inicial maiúscula. */
export function getMonthLabel(date: Date, locale: string) {
  const { code } = getDateLocale(locale);

  return new Intl.DateTimeFormat(code, {
    month: 'long',
    year: 'numeric',
    calendar: 'gregory',
    numberingSystem: 'latn',
  })
    .format(date)
    .replace(/^(?!\p{Script=Georgian})\p{L}/u, letter => letter.toLocaleUpperCase(code));
}

/** O dia da semana no topo do calendário, na forma mais curta do idioma. */
export function getWeekdayLabel(date: Date, locale: string) {
  return format(date, 'ccccc', { locale: getDateLocale(locale) });
}

/** "24 de nov. de 2026 – 9 de dez. de 2026". Se não couber, quebra depois do traço. */
export function getSelectionLabel(startDate: Date, endDate: Date, locale: string) {
  const start = getPeriodLabel(startDate, startDate, locale);

  return isSameDay(startDate, endDate)
    ? start
    : `${start} – ${getPeriodLabel(endDate, endDate, locale)}`;
}

/** "1 dia", "16 dias". O plural de cada idioma vem do navegador. */
export function getDayCountLabel(days: number, locale: string) {
  return new Intl.NumberFormat(getDateLocale(locale).code, {
    style: 'unit',
    unit: 'day',
    unitDisplay: 'long',
    numberingSystem: 'latn',
  }).format(days);
}
