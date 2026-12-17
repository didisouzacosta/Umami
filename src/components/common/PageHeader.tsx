import { Icon } from '@umami/react-zen';
import type { ReactNode } from 'react';
import Link from './Link';
import styles from './PageHeader.module.css';

export function PageHeader({
  title,
  titleSuffix,
  description,
  label,
  icon,
  titleHref,
  inlineActions,
  wrapDescription,
  children,
}: {
  title: string;
  titleSuffix?: ReactNode;
  description?: string;
  label?: ReactNode;
  icon?: ReactNode;
  titleHref?: string;
  /** Ação na linha do título em qualquer largura, com o `label` acima. Sem `titleSuffix` e `description`. */
  inlineActions?: boolean;
  /** A descrição inteira, quebrando linha, em vez de uma linha cortada em 600 px (L12). */
  wrapDescription?: boolean;
  allowEdit?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const heading = title && (
    <h2 className={styles.title}>
      {titleHref ? (
        <Link href={titleHref} className={styles.link}>
          {title}
        </Link>
      ) : (
        title
      )}
    </h2>
  );

  if (inlineActions) {
    return (
      <div className={styles.inline}>
        {icon && (
          <span className={styles.icon}>
            <Icon size="md" color="muted">
              {icon}
            </Icon>
          </span>
        )}
        {label && <div className={styles.label}>{label}</div>}
        {heading}
        <div className={styles.actions}>{children}</div>
      </div>
    );
  }

  return (
    <div className={styles.header}>
      <div className={styles.texts}>
        {label}
        <div className={styles.heading}>
          {icon && (
            <Icon size="md" color="muted">
              {icon}
            </Icon>
          )}
          {heading}
          {titleSuffix && <span className={styles.suffix}>{titleSuffix}</span>}
        </div>
        {description && (
          <p
            className={[styles.description, wrapDescription && styles.descriptionWrap]
              .filter(Boolean)
              .join(' ')}
            title={wrapDescription ? undefined : description}
          >
            {description}
          </p>
        )}
      </div>
      <div className={styles.headerActions}>{children}</div>
    </div>
  );
}
