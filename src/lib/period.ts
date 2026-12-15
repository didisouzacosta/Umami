import { min } from 'date-fns';
import { getTimezoneOffset } from 'date-fns-tz';
import { getDateRangeValue, normalizeTimezone } from '@/lib/date';
import { getDateLocale } from '@/lib/lang';

const MINUTE_MS = 60 * 1000;

const isValidDate = (date?: Date | null): date is Date => !!date && !Number.isNaN(+date);

/**
 * O fuso do período, só para leitura: "GMT−3", "GMT+5:30". Vale o horário de verão do fim do
 * período ou, se ele ainda não acabou, o de agora.
 */
export function getPeriodTimezone(timezone: string, endDate?: Date, now = new Date()) {
  if (!timezone || !isValidDate(endDate)) {
    return '';
  }

  const offset = getTimezoneOffset(normalizeTimezone(timezone), min([endDate, now]));

  if (Number.isNaN(offset)) {
    return '';
  }

  const minutes = Math.round(Math.abs(offset) / MINUTE_MS);

  if (minutes === 0) {
    return 'GMT';
  }

  const rest = minutes % 60;

  return `GMT${offset < 0 ? '−' : '+'}${Math.floor(minutes / 60)}${
    rest ? `:${String(rest).padStart(2, '0')}` : ''
  }`;
}

/** As datas do período, sem repetir o que elas têm em comum: "24 de nov. – 9 de dez. de 2026". */
export function getPeriodLabel(startDate?: Date, endDate?: Date, locale = 'en-US') {
  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return '';
  }

  // O idioma, o calendário e os algarismos são os das outras datas do painel (date-fns).
  const parts = new Intl.DateTimeFormat(getDateLocale(locale).code, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).formatRangeToParts(startDate, endDate);
  const separator = parts.findLastIndex(({ source }) => source === 'startRange') + 1;

  // Quando não cabe numa linha, o texto quebra depois do traço, e não no meio de uma data.
  return parts
    .map(({ value }, index) => {
      const text = value.replace(/\s/g, '\u00a0');

      return separator && index === separator ? text.replace(/\u00a0$/, ' ') : text;
    })
    .join('');
}

/** As setas andam um período pronto; as datas escolhidas e "Todos os períodos" não têm setas. */
export function getPeriodArrows({
  value,
  endDate,
  now = new Date(),
}: {
  value?: string;
  endDate: Date;
  now?: Date;
}) {
  return {
    isVisible: !value?.startsWith('range'),
    canGoForward: endDate <= now,
  };
}

/** O que muda na URL ao escolher um período. Um parâmetro `undefined` sai da URL. */
export function getPeriodParams(
  date: string,
  allTime: { startDate?: Date | null; endDate?: Date | null },
) {
  if (date === 'all' && allTime.startDate && allTime.endDate) {
    return {
      date: `${getDateRangeValue(allTime.startDate, allTime.endDate)}:all`,
      offset: undefined,
      page: 1,
    };
  }

  return { date, offset: undefined, unit: undefined, page: 1 };
}

/** O que muda na URL ao andar `step` períodos com as setas. */
export function getShiftParams(offset: string | number | undefined, step: number) {
  return { offset: Number(offset ?? 0) + step };
}

/**
 * A data no mês ou no ano escolhido, sempre no dia 1: manter o dia 31 num mês mais curto, ou 29 de
 * fevereiro num ano comum, cairia no mês seguinte.
 */
export function changeMonth(date: Date, { month, year }: { month?: number; year?: number }) {
  return new Date(year ?? date.getFullYear(), month ?? date.getMonth(), 1);
}
