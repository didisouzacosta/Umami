// O idioma de um calendário do react-zen: nome do mês, dias da semana, primeiro dia, sentido da
// escrita e os rótulos do leitor de tela. Serve ao `ds/Calendar` e aos calendários que o zen monta
// por dentro (`DatePicker`).
import { getMonthLabel, getWeekdayLabel } from '@/lib/custom-period';
import { formatDate } from '@/lib/date';
import { getDateLocale, getTextDirection } from '@/lib/lang';

export interface CalendarTexts {
  previous: string;
  next: string;
  today: string;
}

export function getCalendarLocaleProps(locale: string, texts: CalendarTexts) {
  const monthLabel = (month: Date) => getMonthLabel(month, locale);

  return {
    locale: getDateLocale(locale),
    dir: getTextDirection(locale) as 'ltr' | 'rtl',
    formatters: {
      formatCaption: monthLabel,
      formatWeekdayName: (date: Date) => getWeekdayLabel(date, locale),
    },
    labels: {
      labelGrid: monthLabel,
      labelPrevious: (_month: Date | undefined) => texts.previous,
      labelNext: (_month: Date | undefined) => texts.next,
      labelDayButton: (date: Date, { today }: { today?: boolean }) => {
        const label = formatDate(date, 'PPPP', locale);
        return today ? `${texts.today}, ${label}` : label;
      },
    },
  };
}
