import { Text } from '@umami/react-zen';
import { formatDistanceToNow } from 'date-fns';
import { useLocale, useTimezone } from '@/components/hooks';
import { isInvalidDate } from '@/lib/date';

export function DateDistance({
  date,
  format,
}: {
  date: Date;
  /** A frase em volta da distância ("Criado há 3 meses"), já traduzida. */
  format?: (distance: string) => string;
}) {
  const { formatTimezoneDate } = useTimezone();
  const { dateLocale } = useLocale();

  if (isInvalidDate(date)) {
    return null;
  }

  const distance = formatDistanceToNow(date, { addSuffix: true, locale: dateLocale });

  return (
    <Text title={formatTimezoneDate(date?.toISOString(), 'PPPpp')}>
      {format ? format(distance) : distance}
    </Text>
  );
}
