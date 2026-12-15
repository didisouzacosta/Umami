import { Calendar as ZenCalendar } from '@umami/react-zen';
import type { ComponentProps } from 'react';
import { useLocale, useMessages } from '@/components/hooks';
import { getCalendarLocaleProps } from '@/lib/calendar-locale';

export type CalendarProps = Omit<
  ComponentProps<typeof ZenCalendar>,
  'locale' | 'dir' | 'formatters' | 'labels' | 'modifiers' | 'modifiersClassNames'
> & {
  /** O dia de hoje no fuso da preferência: ganha o anel, e os seguintes ficam apagados. */
  today: Date;
};

/**
 * O idioma do painel para qualquer calendário do zen: espalhe no `Calendar` ou passe no
 * `calendarProps` do `DatePicker`.
 */
export function useCalendarLocale() {
  const { locale } = useLocale();
  const { t, labels } = useMessages();

  return getCalendarLocaleProps(locale, {
    previous: t(labels.previousPeriod),
    next: t(labels.nextPeriod),
    today: t(labels.today),
  });
}

/** O calendário do zen no idioma e no sentido do painel. O visual está em `app/controls.css`. */
export function Calendar({ today, ...props }: CalendarProps) {
  const calendarLocale = useCalendarLocale();

  return (
    <ZenCalendar
      showOutsideDays={false}
      {...props}
      today={today}
      {...calendarLocale}
      modifiers={{ future: { after: today } }}
      modifiersClassNames={{ future: 'rdp-future' }}
    />
  );
}
