import { Icon } from '@umami/react-zen';
import type { ReactNode } from 'react';
import styles from './Empty.module.css';

export interface EmptyPlaceholderProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  minHeight?: string;
  children?: ReactNode;
}

export function EmptyPlaceholder({
  title,
  description,
  icon,
  minHeight,
  children,
}: EmptyPlaceholderProps) {
  return (
    <div className={styles.full} style={minHeight ? { minHeight } : undefined}>
      {icon && (
        <div className={styles.icon}>
          <Icon size="md">{icon}</Icon>
        </div>
      )}
      {(title || description) && (
        <div className={styles.text}>
          {title && <div className={styles.title}>{title}</div>}
          {description && <div className={styles.description}>{description}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
