import { CopyButton } from '@/components/common/CopyButton';
import { useMessages } from '@/components/hooks';
import styles from './CopyableValue.module.css';

export interface CopyableValueProps {
  /** Rótulo acima da caixa ("URL do servidor"). */
  label?: string;
  /** O que vai para a área de transferência, exatamente como está. */
  value: string;
  /** O que aparece na caixa, quando for diferente de `value`. */
  displayValue?: string;
  className?: string;
}

/** Valor em mono numa linha, com o botão de copiar à direita. No celular, quebra e aparece inteiro. */
export function CopyableValue({ label, value, displayValue, className }: CopyableValueProps) {
  const { t, labels } = useMessages();

  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')} data-slot="copyable-value">
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.box}>
        <span className={styles.value} title={displayValue ?? value}>
          {displayValue ?? value}
        </span>
        <CopyButton value={value} label={t(labels.copy)} size="icon-xs" tone="success" />
      </div>
    </div>
  );
}
