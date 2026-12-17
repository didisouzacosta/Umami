import { useId } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { useMessages } from '@/components/hooks';
import styles from './CopyableValue.module.css';

export interface CopyableValueProps {
  /** Rótulo acima da caixa ("URL do servidor"). */
  label?: string;
  /** O que vai para a área de transferência, exatamente como está. */
  value: string;
  /**
   * O que aparece na caixa, quando for diferente de `value`. Não use para esconder um valor que só
   * aparece uma vez (a chave recém-criada): se a cópia falhar, ele precisa estar na tela para seleção.
   */
  displayValue?: string;
  className?: string;
}

/** Valor em mono numa linha, com o botão de copiar à direita. No celular, quebra e aparece inteiro. */
export function CopyableValue({ label, value, displayValue, className }: CopyableValueProps) {
  const { t, labels } = useMessages();
  const labelId = useId();

  return (
    // Com rótulo, o leitor de tela ouve "URL do servidor, grupo" antes do botão de copiar.
    <div
      className={[styles.root, className].filter(Boolean).join(' ')}
      data-slot="copyable-value"
      role={label ? 'group' : undefined}
      aria-labelledby={label ? labelId : undefined}
    >
      {label && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <div className={styles.box}>
        <span className={styles.value} title={displayValue ?? value}>
          {displayValue ?? value}
        </span>
        <CopyButton value={value} label={t(labels.copy)} size="icon-xs" tone="success" />
      </div>
    </div>
  );
}
