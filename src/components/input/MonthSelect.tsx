import { ListItem, Select } from '@umami/react-zen';
import { useLocale, useMessages } from '@/components/hooks';
import { formatDate } from '@/lib/date';
import styles from './DateFilter.module.css';

export function MonthSelect({ date = new Date(), onChange }) {
  const { locale } = useLocale();
  const { t, labels } = useMessages();
  const month = date.getMonth();
  const year = date.getFullYear();
  const currentYear = new Date().getFullYear();

  const months = [...Array(12)].map((_, i) => i);
  const years = [...Array(10)].map((_, i) => currentYear - i);

  const handleMonthChange = (month: number) => {
    const d = new Date(date);
    d.setMonth(month);
    onChange?.(d);
  };
  const handleYearChange = (year: number) => {
    const d = new Date(date);
    d.setFullYear(year);
    onChange?.(d);
  };

  return (
    <div className={styles.months}>
      <Select
        value={month}
        onChange={value => handleMonthChange(value as number)}
        className={styles.month}
        buttonProps={{ 'aria-label': t(labels.month) }}
        popoverProps={{ className: styles.list }}
      >
        {months.map(m => {
          return (
            <ListItem id={m} key={m}>
              {formatDate(new Date(year, m, 1), 'MMMM', locale)}
            </ListItem>
          );
        })}
      </Select>
      <Select
        value={year}
        onChange={value => handleYearChange(value as number)}
        className={styles.year}
        buttonProps={{ 'aria-label': t(labels.year) }}
        popoverProps={{ className: styles.list }}
      >
        {years.map(y => {
          return (
            <ListItem id={y} key={y}>
              {y}
            </ListItem>
          );
        })}
      </Select>
    </div>
  );
}
