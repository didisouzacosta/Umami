import { FloatingTooltip } from '@umami/react-zen';
import type { ReactNode } from 'react';
import styles from './ChartTooltip.module.css';

export interface ChartTooltipProps {
  title?: string;
  color?: string;
  value?: ReactNode;
}

/** O cartão do tooltip, sem posição: é o que a galeria mostra. */
export function ChartTooltipCard({ title, color, value }: ChartTooltipProps) {
  return (
    <div className={styles.card}>
      {title && <div className={styles.title}>{title}</div>}
      <div className={styles.row}>
        {color && <span className={styles.dot} style={{ backgroundColor: color }} />}
        <span>{value}</span>
      </div>
    </div>
  );
}

export function ChartTooltip(props: ChartTooltipProps) {
  return (
    <FloatingTooltip className={styles.floating}>
      <ChartTooltipCard {...props} />
    </FloatingTooltip>
  );
}
