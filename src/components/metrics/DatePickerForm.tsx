import { Button, ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import { toZonedTime } from 'date-fns-tz';
import { useState } from 'react';
import { Calendar } from '@/components/ds/Calendar';
import { ModalFooter } from '@/components/ds/Modal';
import { useLocale, useMessages, useMobile, useTimezone } from '@/components/hooks';
import {
  canApplyPeriod,
  getCalendarMonth,
  getDayCountLabel,
  getInitialSelection,
  getPeriodDays,
  getPeriodValue,
  getSelectedPeriod,
  getSelectionLabel,
  type PeriodMode,
} from '@/lib/custom-period';
import styles from './DatePickerForm.module.css';

export function DatePickerForm({
  startDate,
  endDate,
  minDate,
  maxDate,
  today: fixedToday,
  onChange,
  onClose,
}: {
  startDate?: Date;
  endDate?: Date;
  minDate?: Date;
  maxDate?: Date;
  /** Só a galeria fixa o dia de hoje. */
  today?: Date;
  onChange: (value: string) => void;
  onClose: () => void;
}) {
  const { t, labels } = useMessages();
  const { locale } = useLocale();
  const { timezone } = useTimezone();
  const { isPhone } = useMobile();
  const [today] = useState(() => fixedToday ?? toZonedTime(new Date(), timezone));
  const [selection, setSelection] = useState(() => getInitialSelection(startDate, endDate, today));
  const { mode } = selection;
  const period = getSelectedPeriod(selection);
  const canApply = canApplyPeriod(selection, { minDate, maxDate });
  const months = isPhone ? 1 : 2;

  const handleSave = () => {
    const value = getPeriodValue(selection);

    if (canApply && value) {
      onChange(value);
    }
  };

  return (
    <div className={styles.form}>
      <ToggleGroup
        className={styles.modes}
        aria-label={t(labels.customRange)}
        value={[mode]}
        onChange={([next]) => {
          // Clicar no que já está escolhido devolve uma lista vazia.
          if (next) {
            setSelection({ ...selection, mode: next as PeriodMode });
          }
        }}
      >
        <ToggleGroupItem id="day">{t(labels.singleDay)}</ToggleGroupItem>
        <ToggleGroupItem id="range">{t(labels.dateRange)}</ToggleGroupItem>
      </ToggleGroup>
      {mode === 'day' ? (
        <Calendar
          key="day"
          className={`${styles.calendar} ${styles.single}`}
          today={today}
          value={selection.date}
          minValue={minDate}
          maxValue={maxDate}
          onChange={date => setSelection({ ...selection, date })}
          required
        />
      ) : (
        <Calendar
          // Com outro número de meses, volta a abrir no fim do período.
          key={`range-${months}`}
          className={styles.calendar}
          today={today}
          mode="range"
          numberOfMonths={months}
          // react-zen's CalendarProps type drops range-only props
          {...{ resetOnSelect: true }}
          selected={{ from: selection.startDate, to: selection.endDate }}
          defaultValue={getCalendarMonth(selection.endDate, today, months)}
          minValue={minDate}
          maxValue={maxDate}
          onSelect={selected => {
            const range = selected as { from?: Date; to?: Date } | undefined;
            setSelection({ ...selection, startDate: range?.from, endDate: range?.to });
          }}
          required
        />
      )}
      <p className={styles.summary} aria-live="polite">
        {period && (
          <>
            <span>{getSelectionLabel(period.startDate, period.endDate, locale)}</span>
            <span className={styles.days}>
              {getDayCountLabel(getPeriodDays(period.startDate, period.endDate), locale)}
            </span>
          </>
        )}
      </p>
      <ModalFooter>
        <Button variant="outline" onPress={onClose}>
          {t(labels.cancel)}
        </Button>
        <Button variant="primary" onPress={handleSave} isDisabled={!canApply}>
          {t(labels.apply)}
        </Button>
      </ModalFooter>
    </div>
  );
}
