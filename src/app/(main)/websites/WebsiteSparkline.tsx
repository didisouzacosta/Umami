import { useMemo } from 'react';
import { useMessages } from '@/components/hooks';
import { getSparkline, SPARKLINE_HEIGHT, SPARKLINE_WIDTH } from '@/lib/sparkline';
import styles from './WebsiteSparkline.module.css';

export function WebsiteSparkline({
  values,
  total = 0,
  isLoading = false,
}: {
  values?: number[];
  total?: number;
  isLoading?: boolean;
}) {
  const { t, labels } = useMessages();
  const tooltipLabel = `${total.toLocaleString()} ${t(labels.visitors).toLocaleLowerCase()}`;
  const sparkline = useMemo(() => getSparkline(values), [values]);

  if (isLoading) {
    return <div className={styles.loading} />;
  }

  return (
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
}
