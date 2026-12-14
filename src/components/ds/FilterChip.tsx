import { Button, Icon, Tooltip, TooltipTrigger } from '@umami/react-zen';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { useMessages } from '@/components/hooks';
import { X } from '@/components/icons';
import styles from './FilterChip.module.css';

/** Barra dos filtros ativos: os chips à esquerda e os botões de ícone à direita. */
export function FilterChipBar({ actions, children }: { actions: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.bar}>
      {/* Recebe o foco quando um chip some, para o teclado não voltar ao começo da página. */}
      <ul className={styles.chips} tabIndex={-1}>
        {children}
      </ul>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}

/** Botão de ícone da barra, com a dica e o nome para o leitor de tela. */
export function FilterChipAction({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  onPress: () => void;
}) {
  return (
    <TooltipTrigger delay={0}>
      <Button variant="quiet" size="icon-sm" aria-label={label} onPress={onPress}>
        <Icon>{icon}</Icon>
      </Button>
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** Um filtro ativo: campo, operador e valor. Sem `value`, o próprio campo é o destaque. */
export function FilterChip({
  label,
  operator,
  value,
  onRemove,
  ...props
}: {
  label: ReactNode;
  operator?: ReactNode;
  value?: string;
  onRemove: () => void;
} & Omit<ComponentProps<'li'>, 'value' | 'children'>) {
  const { t, labels } = useMessages();
  const id = useId();

  return (
    <li {...props}>
      <div className={styles.chip}>
        {value === undefined ? (
          <span id={id} className={styles.value}>
            {label}
          </span>
        ) : (
          <>
            <span id={id} className={styles.label}>
              {label}
            </span>
            <span className={styles.operator}>{operator}</span>
            <span className={styles.value} title={value}>
              {value}
            </span>
          </>
        )}
        <button
          type="button"
          className={styles.remove}
          aria-label={t(labels.removeFilter)}
          aria-describedby={id}
          data-slot="filter-chip-remove"
          onClick={event => {
            event.currentTarget.closest('ul')?.focus();
            onRemove();
          }}
        >
          <X aria-hidden />
        </button>
      </div>
    </li>
  );
}
