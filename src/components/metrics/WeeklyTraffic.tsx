import { Tooltip, TooltipTrigger } from '@umami/react-zen';
import { type CSSProperties, Fragment } from 'react';
import { ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { WeeklySkeleton } from '@/components/ds/Skeleton';
import { useLocale, useMessages, useWeeklyTrafficQuery } from '@/components/hooks';
import { getDayOfWeekAsDate } from '@/lib/date';
import { formatLongNumber } from '@/lib/format';
import { formatWeekday } from '@/lib/weekday';
import {
  formatHour,
  formatWeeklyCell,
  getWeekdayOrder,
  getWeeklyLevel,
  getWeeklyMax,
  WEEKLY_LEVELS,
} from '@/lib/weekly-traffic';
import styles from './WeeklyTraffic.module.css';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const HOUR_LABEL_STEP = 3;

export function WeeklyTraffic({ websiteId }: { websiteId: string }) {
  const { data, isLoading, isFetching, error } = useWeeklyTrafficQuery(websiteId);

  return (
    <LoadingPanel
      data={data}
      isEmpty={!!data && getWeeklyMax(data) === 0}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      skeleton={<WeeklySkeleton />}
    >
      {data && <WeeklyGrid days={data} />}
    </LoadingPanel>
  );
}

/** Visitantes por dia da semana (linhas, de domingo a sábado em `days`) e hora (colunas). */
export function WeeklyGrid({ days }: { days: number[][] }) {
  const { dateLocale, locale } = useLocale();
  const { t, labels } = useMessages();
  const max = getWeeklyMax(days);
  const visitorsLabel = t(labels.visitors).toLocaleLowerCase(locale);

  return (
    <div className={styles.root}>
      <div className={styles.grid}>
        {HOURS.filter(hour => hour % HOUR_LABEL_STEP === 0).map(hour => (
          <span
            key={hour}
            className={styles.hour}
            style={{ gridColumn: `${hour + 2} / span ${HOUR_LABEL_STEP}` }}
          >
            {formatHour(hour, dateLocale)}
          </span>
        ))}
        {getWeekdayOrder(dateLocale.options?.weekStartsOn).map(day => (
          <Fragment key={day}>
            <span className={styles.day}>{formatWeekday(getDayOfWeekAsDate(day), dateLocale)}</span>
            {HOURS.map(hour => (
              <WeeklyCell
                key={hour}
                title={formatWeeklyCell(day, hour, dateLocale)}
                value={`${formatLongNumber(days[day]?.[hour] ?? 0)} ${visitorsLabel}`}
                level={getWeeklyLevel(days[day]?.[hour], max)}
              />
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function WeeklyCell({ title, value, level }: { title: string; value: string; level: number }) {
  const cell = (
    <div
      role="img"
      tabIndex={0}
      aria-label={`${title}: ${value}`}
      className={styles.cell}
      data-level={level}
      style={{ '--weekly-share': `${(level / (WEEKLY_LEVELS - 1)) * 100}%` } as CSSProperties}
    />
  );

  if (!level) {
    return cell;
  }

  return (
    <TooltipTrigger delay={0}>
      {cell}
      <Tooltip placement="right" className="bg-transparent p-0">
        <ChartTooltipCard title={title} value={value} color="var(--ds-chart-1)" />
      </Tooltip>
    </TooltipTrigger>
  );
}
