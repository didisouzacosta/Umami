import type { ReactNode } from 'react';
import styles from './ActionRow.module.css';

/** Grupo de `ActionRow`, com divisória entre as linhas. */
export function ActionRows({ children }: { children: ReactNode }) {
  return <div className={styles.list}>{children}</div>;
}

/**
 * Uma ação com título e descrição à esquerda e o botão (`children`) à direita. Abaixo de 768 o botão
 * desce e ocupa a largura toda.
 */
export function ActionRow({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.row}>
      <div className={styles.text}>
        <div className={styles.title}>{title}</div>
        {description && <div className={styles.description}>{description}</div>}
      </div>
      <div className={styles.action}>{children}</div>
    </div>
  );
}
