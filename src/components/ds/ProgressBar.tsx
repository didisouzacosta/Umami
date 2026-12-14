import { ProgressIndicator, ProgressTrack, ProgressBar as ZenProgressBar } from '@umami/react-zen';
import styles from './ProgressBar.module.css';

/**
 * Barra de progresso. Com `value` (0 a 100) mostra o andamento; sem ele, corre até o trabalho
 * acabar. `thin` é a de 2 px, na divisa do modal que está enviando e do cartão que atualiza.
 */
export function ProgressBar({
  label,
  value,
  thin,
  className,
}: {
  /** Nome para o leitor de tela. */
  label: string;
  value?: number;
  thin?: boolean;
  className?: string;
}) {
  const isIndeterminate = value === undefined;

  return (
    <ZenProgressBar
      aria-label={label}
      value={value ?? null}
      className={[
        styles.bar,
        thin && styles.thin,
        isIndeterminate && styles.indeterminate,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ProgressTrack className={styles.track}>
        {/* `data-progress`: o theme.css não a para com movimento reduzido. */}
        <ProgressIndicator
          className={styles.indicator}
          data-progress={isIndeterminate ? '' : undefined}
        />
      </ProgressTrack>
    </ZenProgressBar>
  );
}
