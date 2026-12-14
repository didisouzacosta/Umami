import { Icon } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { isBlank } from '@/lib/blank';
import styles from './Details.module.css';

// Grade de rótulo e valor: três colunas no computador e duas no celular. `compact` fica em duas.
export function Details({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <dl className={compact ? `${styles.details} ${styles.compact}` : styles.details}>{children}</dl>
  );
}

export function Detail({
  label,
  icon,
  children,
}: {
  label: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={styles.detail}>
      <dt>{label}</dt>
      <dd>
        {icon && <Icon>{icon}</Icon>}
        {isBlank(children) ? '—' : children}
      </dd>
    </div>
  );
}
