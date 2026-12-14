import { Button, Icon, ListItem, Select } from '@umami/react-zen';
import { toZonedTime } from 'date-fns-tz';
import { type ReactNode, useRef } from 'react';
import {
  useDateRange,
  useDateRangeQuery,
  useMessages,
  useNavigation,
  useTimezone,
} from '@/components/hooks';
import { ChevronRight } from '@/components/icons';
import { getDateRangeValue } from '@/lib/date';
import { getPeriodArrows, getPeriodParams, getPeriodTimezone, getShiftParams } from '@/lib/period';
import { DateFilter } from './DateFilter';
import styles from './DateFilter.module.css';

export interface WebsiteDateFilterProps {
  websiteId?: string;
  compare?: string;
  showAllTime?: boolean;
  showButtons?: boolean;
  allowCompare?: boolean;
}

export function WebsiteDateFilter({
  websiteId,
  showAllTime = true,
  showButtons = true,
  allowCompare,
}: WebsiteDateFilterProps) {
  const { timezone } = useTimezone();
  // As datas são as dos gráficos: no fuso da preferência, e não no do navegador.
  const { dateRange, isAllTime } = useDateRange({ timezone });
  const {
    router,
    updateParams,
    query: { compare = 'prev', offset = 0 },
  } = useNavigation();
  const arrows = getPeriodArrows({ ...dateRange, now: toZonedTime(new Date(), timezone) });
  const websiteDateRange = useDateRangeQuery(websiteId);
  const hasData = !!websiteDateRange.startDate && !!websiteDateRange.endDate;

  const dateValue =
    Number(offset) !== 0
      ? getDateRangeValue(dateRange.startDate, dateRange.endDate)
      : dateRange.value;

  return (
    <div className={styles.controls}>
      <PeriodGroup
        arrows={showButtons && arrows.isVisible ? arrows : undefined}
        onShift={step => router.push(updateParams(getShiftParams(offset, step)))}
      >
        {anchor => (
          <DateFilter
            isGrouped
            value={dateValue}
            timezone={getPeriodTimezone(timezone, dateRange.endDate)}
            onChange={date => router.push(updateParams(getPeriodParams(date, websiteDateRange)))}
            showAllTime={hasData && showAllTime}
            renderDate={Number(offset) !== 0}
            popoverProps={{ anchor }}
          />
        )}
      </PeriodGroup>
      {allowCompare && !isAllTime && (
        <PeriodCompare
          value={compare}
          onChange={compare => router.push(updateParams({ compare }))}
        />
      )}
    </div>
  );
}

/** O grupo unido: seta, período e seta. A lista abre na largura do grupo, e não na do botão. */
export function PeriodGroup({
  arrows,
  onShift,
  children,
}: {
  arrows?: { canGoForward: boolean };
  onShift?: (step: number) => void;
  children: (anchor: React.RefObject<HTMLDivElement>) => ReactNode;
}) {
  const { t, labels } = useMessages();
  const ref = useRef<HTMLDivElement>(null);

  const renderArrow = (label: string, step: number, isDisabled = false) => (
    <Button
      variant="quiet"
      size="icon"
      className={styles.arrow}
      aria-label={label}
      isDisabled={isDisabled}
      onPress={() => onShift?.(step)}
    >
      <Icon>
        <ChevronRight />
      </Icon>
    </Button>
  );

  return (
    <div ref={ref} className={styles.group}>
      {arrows && renderArrow(t(labels.previousPeriod), -1)}
      {children(ref)}
      {arrows && renderArrow(t(labels.nextPeriod), 1, !arrows.canGoForward)}
    </div>
  );
}

export function PeriodCompare({
  value,
  onChange,
}: {
  value: string;
  onChange?: (value: string) => void;
}) {
  const { t, labels } = useMessages();

  return (
    <div className={styles.compare}>
      <span>{t(labels.versus)}</span>
      <Select
        value={value}
        onChange={next => onChange?.(String(next))}
        className={styles.compareSelect}
        buttonProps={{ 'aria-label': t(labels.compare) }}
        popoverProps={{ className: styles.list }}
      >
        <ListItem id="prev">{t(labels.previousPeriod)}</ListItem>
        <ListItem id="yoy">{t(labels.previousYear)}</ListItem>
      </Select>
    </div>
  );
}
