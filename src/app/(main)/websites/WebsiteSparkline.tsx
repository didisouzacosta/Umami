import { useMemo } from 'react';
import { useLocale, useMessages } from '@/components/hooks';
import { getSparkline, SPARKLINE_HEIGHT, SPARKLINE_WIDTH } from '@/lib/sparkline';
import styles from './WebsiteSparkline.module.css';

export function WebsiteSparkline({
  values,
  total = 0,
  isLoading = false,
  showTotal = false,
}: {
  values?: number[];
  total?: number;
  isLoading?: boolean;
  /** O total de visitantes ao lado do gráfico (lista de sites, L7.1). */
  showTotal?: boolean;
}) {
  const { t, labels } = useMessages();
  const { locale } = useLocale();
  const tooltipLabel = `${total.toLocaleString(locale)} ${t(labels.visitors).toLocaleLowerCase()}`;
  const sparkline = useMemo(() => getSparkline(values), [values]);

  if (isLoading) {
    return <div className={styles.loading} />;
  }

  const chart = (
    <div className={styles.sparkline} title={tooltipLabel}>
      <svg
        viewBox={`0 0 ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={tooltipLabel}
      >
        {sparkline && (
          <>
            <polygon className={styles.area} points={sparkline.area} />
            <polyline className={styles.line} points={sparkline.line} />
          </>
        )}
      </svg>
    </div>
  );

  if (!showTotal) {
    return chart;
  }

  return (
    <div className={styles.withTotal}>
      {chart}
      <span className={styles.total} aria-hidden="true">
        {total.toLocaleString(locale)}
      </span>
    </div>
  );
}
