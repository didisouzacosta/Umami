import type { ReactNode } from 'react';
import styles from './CodeBlock.module.css';

export interface CodeBlockProps {
  /** A linguagem, no cabeçalho ("HTML"). */
  caption: ReactNode;
  code: string;
  /** Controle à direita do cabeçalho, como o botão de copiar da L12. */
  action?: ReactNode;
  className?: string;
}

/** Código em mono sobre `subtle`, com a linguagem em cima. A linha quebra em vez de rolar. */
export function CodeBlock({ caption, code, action, className }: CodeBlockProps) {
  return (
    <div className={[styles.block, className].filter(Boolean).join(' ')} data-slot="code-block">
      <div className={styles.header}>
        <span className={styles.caption}>{caption}</span>
        {action}
      </div>
      <pre className={styles.code}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
