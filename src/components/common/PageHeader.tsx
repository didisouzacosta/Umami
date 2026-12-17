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
  /** Texto, ou texto com um link (como o "O que é MCP?"). O `title` de dica só vale para texto. */
  description?: ReactNode;
  /** A descrição quebra em linhas em vez de cortar com reticências, até a largura do cabeçalho. */
  wrapDescription?: boolean;
  label?: ReactNode;
  icon?: ReactNode;
  titleHref?: string;
  /**
   * Ação na linha do título em qualquer largura, com o `label` acima e a `description`, se houver, embaixo
   * em toda a largura. Sem `titleSuffix`.
   */
  inlineActions?: boolean;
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

  const descriptionElement = (className?: string) =>
    description && (
      <p
        className={[styles.description, className, wrapDescription && styles.descriptionWrap]
          .filter(Boolean)
          .join(' ')}
        title={typeof description === 'string' && !wrapDescription ? description : undefined}
      >
        {description}
      </p>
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
        {descriptionElement(styles.inlineDescription)}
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
        {descriptionElement()}
      </div>
      <div className={styles.headerActions}>{children}</div>
    </div>
  );
}
