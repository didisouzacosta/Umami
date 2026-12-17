import { Badge } from '@umami/react-zen';
import { type ReactNode, useId } from 'react';
import styles from './SdksPage.module.css';

/** Cartão da L12.2: título, descrição, o selo da tecnologia à direita e o conteúdo embaixo. */
export function SdkCard({
  title,
  description,
  badge,
  children,
}: {
  title: string;
  description: string;
  badge: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTexts}>
          <h2 id={titleId} className={styles.cardTitle}>
            {title}
          </h2>
          <p className={styles.cardDescription}>{description}</p>
        </div>
        <span className={styles.cardBadge}>
          <Badge>{badge}</Badge>
        </span>
      </div>
      {children}
    </section>
  );
}
