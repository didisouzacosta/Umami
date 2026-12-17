import type { ReactNode } from 'react';
import styles from './ConnectionStep.module.css';

export interface ConnectionStepProps {
  number: number;
  title: string;
  description?: ReactNode;
  /** O conteúdo do passo (botões, abas, blocos de código), embaixo do texto. */
  children?: ReactNode;
  className?: string;
}

/** Passo numerado das páginas de Conexões: número num círculo `accent-subtle`, título e descrição. */
export function ConnectionStep({
  number,
  title,
  description,
  children,
  className,
}: ConnectionStepProps) {
  return (
    <div className={[styles.step, className].filter(Boolean).join(' ')} data-slot="connection-step">
      <span className={styles.number}>{number}</span>
      <div className={styles.text}>
        <h3 className={styles.title}>{title}</h3>
        {description && <div className={styles.description}>{description}</div>}
      </div>
      {children && <div className={styles.content}>{children}</div>}
    </div>
  );
}
