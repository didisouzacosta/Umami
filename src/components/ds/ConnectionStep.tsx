import type { ReactNode } from 'react';
import styles from './ConnectionStep.module.css';

export interface ConnectionStepProps {
  number: number;
  title: string;
  description?: ReactNode;
  /** O conteúdo do passo (botões, abas, blocos de código), embaixo do texto. */
  children?: ReactNode;
  /** Nível do título: 3 por padrão; 4 para um passo dentro de outro passo (a aba Claude do MCP). */
  headingLevel?: 3 | 4;
  className?: string;
}

/**
 * Passo numerado das páginas de Conexões: número num círculo `accent-subtle`, título e descrição. O
 * título é `h3`, ou `h4` com `headingLevel={4}`.
 */
export function ConnectionStep({
  number,
  title,
  description,
  children,
  headingLevel = 3,
  className,
}: ConnectionStepProps) {
  const Heading = headingLevel === 4 ? 'h4' : 'h3';

  return (
    <div className={[styles.step, className].filter(Boolean).join(' ')} data-slot="connection-step">
      <span className={styles.number}>{number}</span>
      <div className={styles.text}>
        <Heading className={styles.title}>{title}</Heading>
        {description && <div className={styles.description}>{description}</div>}
      </div>
      {children && <div className={styles.content}>{children}</div>}
    </div>
  );
}
