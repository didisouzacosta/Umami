import { Calendar as ZenCalendar } from '@umami/react-zen';
import type { ComponentProps } from 'react';
import { useLocale, useMessages } from '@/components/hooks';
import { getMonthLabel, getWeekdayLabel } from '@/lib/custom-period';
import { formatDate } from '@/lib/date';

export type CalendarProps = Omit<
  ComponentProps<typeof ZenCalendar>,
  'locale' | 'dir' | 'formatters' | 'labels' | 'modifiers' | 'modifiersClassNames'
> & {
  /** O dia de hoje no fuso da preferência: ganha o anel, e os seguintes ficam apagados. */
  today: Date;
};

/** O calendário do zen no idioma e no sentido do painel. O visual está em `app/controls.css`. */
export function Calendar({ today, ...props }: CalendarProps) {
  const { locale, dateLocale, dir } = useLocale();
  const { t, labels } = useMessages();
  const monthLabel = (month: Date) => getMonthLabel(month, locale);

  return (
    <ZenCalendar
      showOutsideDays={false}
      {...props}
      today={today}
      locale={dateLocale}
      dir={dir}
      formatters={{
        formatCaption: monthLabel,
        formatWeekdayName: date => getWeekdayLabel(date, locale),
      }}
      labels={{
        labelGrid: monthLabel,
        labelPrevious: () => t(labels.previousPeriod),
        labelNext: () => t(labels.nextPeriod),
        labelDayButton: (date, { today }) => {
          const label = formatDate(date, 'PPPP', locale);
          return today ? `${t(labels.today)}, ${label}` : label;
        },
      }}
      modifiers={{ future: { after: today } }}
      modifiersClassNames={{ future: 'rdp-future' }}
    />
  );
}
