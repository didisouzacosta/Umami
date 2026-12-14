import { Row, type RowProps } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { ArrowRight, Minus } from '@/components/icons';
import { getChange } from '@/lib/change';
import styles from './ChangeLabel.module.css';

export function ChangeLabel({
  value,
  reverseColors,
  className,
  children,
  ...props
}: {
  value: number;
  title?: string;
  reverseColors?: boolean;
  children?: ReactNode;
} & RowProps) {
  const { direction, tone } = getChange(value, reverseColors);

  return (
    <Row {...props} className={[styles.change, styles[tone], className].filter(Boolean).join(' ')}>
      {direction === 'flat' ? (
        <Minus className={styles.icon} aria-hidden />
      ) : (
        <ArrowRight className={`${styles.icon} ${styles[direction]}`} aria-hidden />
      )}
      {children || value}
    </Row>
  );
}
