import { Icon, ListItem, ListSeparator, Select, type SelectProps } from '@umami/react-zen';
import { Fragment, type Key, useState } from 'react';
import { Modal } from '@/components/ds/Modal';
import { useLocale, useMessages, useMobile, useTimezone } from '@/components/hooks';
import { Calendar } from '@/components/icons';
import { DatePickerForm } from '@/components/metrics/DatePickerForm';
import { getMaxSelectableDate, parseDateRange } from '@/lib/date';
import { getPeriodLabel } from '@/lib/period';
import styles from './DateFilter.module.css';

const classNames = (...names: unknown[]) => names.filter(Boolean).join(' ');

export interface DateFilterProps extends Omit<SelectProps, 'value' | 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  showAllTime?: boolean;
  renderDate?: boolean;
  placement?: any;
  /** O fuso do período. Só o grupo unido do painel o mostra, com o calendário. */
  timezone?: string;
  /** Faz parte do grupo unido do painel, e não de um formulário. */
  isGrouped?: boolean;
}

export function DateFilter({
  value,
  onChange,
  showAllTime,
  renderDate,
  placement = 'bottom',
  timezone,
  isGrouped,
  className,
  buttonProps,
  popoverProps,
  ...props
}: DateFilterProps) {
  const { t, labels } = useMessages();
  const { locale } = useLocale();
  const [showPicker, setShowPicker] = useState(false);
  const { startDate, endDate } = parseDateRange(value) || {};
  const { timezone: userTimezone } = useTimezone();
  const { isMobile } = useMobile();

  const options = [
    { label: t(labels.today), value: '0day' },
    {
      label: t(labels.lastHours, { x: '24' }),
      value: '24hour',
    },
    {
      label: t(labels.thisWeek),
      value: '0week',
      divider: true,
    },
    {
      label: t(labels.lastDays, { x: '7' }),
      value: '7day',
    },
    {
      label: t(labels.thisMonth),
      value: '0month',
      divider: true,
    },
    {
      label: t(labels.lastDays, { x: '30' }),
      value: '30day',
    },
    {
      label: t(labels.lastDays, { x: '90' }),
      value: '90day',
    },
    { label: t(labels.thisYear), value: '0year' },
    {
      label: t(labels.lastMonths, { x: '6' }),
      value: '6month',
      divider: true,
    },
    {
      label: t(labels.lastMonths, { x: '12' }),
      value: '12month',
    },
    showAllTime && {
      label: t(labels.allTime),
      value: 'all',
      divider: true,
    },
    {
      label: t(labels.customRange),
      value: 'custom',
      divider: true,
    },
  ]
    .filter(n => n)
    .map((a, id) => ({ ...a, id }));

  const handleChange = (value: Key) => {
    if (value === 'custom') {
      setShowPicker(true);
      return;
    }
    onChange(value.toString());
  };

  const handlePickerChange = (value: string) => {
    setShowPicker(false);
    onChange(value.toString());
  };

  const renderValue = ({ defaultChildren }) => {
    const label =
      ((value?.startsWith('range') || renderDate) && getPeriodLabel(startDate, endDate, locale)) ||
      defaultChildren;

    if (!isGrouped) {
      return label;
    }

    return (
      <>
        <Icon className={styles.icon}>
          <Calendar />
        </Icon>
        <span className={styles.value}>
          <span className={styles.label}>{label}</span>
          {timezone && (
            <span className={styles.timezone} dir="ltr">
              {timezone}
            </span>
          )}
        </span>
      </>
    );
  };

  const selectedValue = value.endsWith(':all') ? 'all' : value;

  // O calendário abre no período do painel: os dias do fuso da preferência, e não do navegador.
  const picked = parseDateRange(value, undefined, locale, userTimezone);

  const [side, align] = String(placement).split(' ');

  return (
    <>
      <Select
        {...props}
        className={classNames(isGrouped && styles.period, className)}
        buttonProps={{
          ...buttonProps,
          className: classNames(isGrouped && styles.trigger, buttonProps?.className),
        }}
        value={selectedValue}
        placeholder={t(labels.selectDate)}
        onChange={handleChange}
        renderValue={renderValue}
        popoverProps={{
          sideOffset: isGrouped ? 8 : 4,
          ...popoverProps,
          className: classNames(styles.list, isGrouped && styles.periods, popoverProps?.className),
          side: side as any,
          align: (align === 'top' ? 'start' : align === 'bottom' ? 'end' : align) as any,
          style: isMobile
            ? {
                // Base UI's positioned wrapper contains React Zen's fullscreen popup.
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                width: '100vw',
                height: '100dvh',
                transform: 'none',
              }
            : { minWidth: 200 },
        }}
        isFullscreen={isMobile}
      >
        {options.map(({ label, value, divider }: any) => {
          return (
            <Fragment key={label}>
              {divider && <ListSeparator />}
              <ListItem id={value}>{label}</ListItem>
            </Fragment>
          );
        })}
      </Select>
      <Modal
        title={t(labels.customRange)}
        size="M"
        fillPhone
        isOpen={showPicker}
        onOpenChange={setShowPicker}
      >
        {({ close }) => (
          <DatePickerForm
            startDate={picked?.startDate}
            endDate={picked?.endDate}
            minDate={new Date(2000, 0, 1)}
            maxDate={getMaxSelectableDate()}
            onChange={handlePickerChange}
            onClose={close}
          />
        )}
      </Modal>
    </>
  );
}
