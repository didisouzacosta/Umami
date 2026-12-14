import styles from './Legend.module.css';

export interface LegendEntry {
  label: string;
  color: string;
  /** Linha do período anterior: mostra o traço no lugar do ponto. */
  dashed?: boolean;
  hidden?: boolean;
}

export function Legend({
  items,
  onClick,
}: {
  items: LegendEntry[];
  onClick: (label: string) => void;
}) {
  if (!items.length) {
    return null;
  }

  return (
    <div className={styles.legend}>
      {items.map(({ label, color, dashed, hidden }) => (
        <button
          key={label}
          type="button"
          className={styles.item}
          aria-pressed={!hidden}
          title={label}
          onClick={() => onClick(label)}
        >
          <span className={styles.marker} data-dashed={dashed ? '' : undefined} style={{ color }} />
          <span className={styles.label}>{label}</span>
        </button>
      ))}
    </div>
  );
}
