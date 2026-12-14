import { format, type Locale } from 'date-fns';

// Em alguns idiomas a "abreviação" do dia é a palavra inteira ("segunda"), que não cabe na coluna.
export function formatWeekday(date: Date, locale?: Locale) {
  const label = format(date, 'EEE', { locale });

  return label.length > 4 ? format(date, 'EEEEEE', { locale }) : label;
}
