import {
  Button,
  Icon,
  ListItem,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Select,
} from '@umami/react-zen';
import { Children, Fragment, type ReactNode, useEffect, useId, useRef } from 'react';
import { Empty } from '@/components/common/Empty';
import { useMessages } from '@/components/hooks';
import { Plus, X } from '@/components/icons';
import type { FilterFieldGroup } from '@/lib/filter-editor';
import styles from './FilterFields.module.css';

export interface FilterFieldsProps {
  groups: FilterFieldGroup[];
  onAdd: (id: string) => void;
  match?: string;
  /** Sem ele, não há "Correspondência". */
  onMatchChange?: (match: string) => void;
  /** As linhas (`FilterRow`). */
  children?: ReactNode;
}

/**
 * Editor de filtros: os campos à esquerda e as linhas à direita. Sem largura (celular), a lista vira
 * um botão "+". Dentro de uma altura limitada, cada lado rola por si.
 */
export function FilterFields({
  groups,
  onAdd,
  match = 'all',
  onMatchChange,
  children,
}: FilterFieldsProps) {
  const { t, labels, messages } = useMessages();
  const rows = useRef<HTMLDivElement>(null);
  const count = Children.count(children);
  const previousCount = useRef(count);

  // A linha nova entra no fim, que pode estar fora da vista.
  useEffect(() => {
    if (count > previousCount.current) {
      rows.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
    }
    previousCount.current = count;
  }, [count]);

  return (
    <div className={styles.root}>
      <div className={styles.layout}>
        <div className={styles.fields} data-slot="filter-fields">
          {groups.map(({ key, label, items }) => (
            <FieldGroup key={key} label={label} items={items} onAdd={onAdd} />
          ))}
        </div>
        {/* Recebe o foco quando uma linha some, para o teclado não voltar ao começo do modal. */}
        <div ref={rows} className={styles.rows} data-slot="filter-rows" tabIndex={-1}>
          <div className={styles.toolbar} data-empty={!onMatchChange || undefined}>
            <div className={styles.add}>
              <MenuTrigger>
                <Button variant="outline" size="icon-sm" aria-label={t(labels.selectFilter)}>
                  <Icon size="sm">
                    <Plus />
                  </Icon>
                </Button>
                <Menu>
                  {groups.map(({ key, label, items }) => {
                    const options = items.map(item => (
                      <MenuItem key={item.id} id={item.id} onAction={() => onAdd(item.id)}>
                        {item.label}
                      </MenuItem>
                    ));
                    return label ? (
                      <MenuSection key={key} title={label}>
                        {options}
                      </MenuSection>
                    ) : (
                      <Fragment key={key}>{options}</Fragment>
                    );
                  })}
                </Menu>
              </MenuTrigger>
            </div>
            {onMatchChange && (
              <Select
                className={styles.match}
                label={t(labels.match)}
                value={match}
                onChange={value => onMatchChange(value as string)}
                renderValue={({ defaultChildren }) => (
                  <>
                    <span className={styles.matchPrefix} aria-hidden="true">
                      {t(labels.match)}:{' '}
                    </span>
                    {defaultChildren}
                  </>
                )}
              >
                <ListItem id="all">{t(labels.matchAll)}</ListItem>
                <ListItem id="any">{t(labels.matchAny)}</ListItem>
              </Select>
            )}
          </div>
          {count > 0 ? (
            children
          ) : (
            <div className={styles.empty}>
              <Empty message={t(messages.nothingSelected)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldGroup({
  label,
  items,
  onAdd,
}: Omit<FilterFieldGroup, 'key'> & { onAdd: (id: string) => void }) {
  const id = useId();

  return (
    <div role="group" aria-labelledby={label && id} className={styles.group}>
      {label && (
        <div id={id} className={styles.groupTitle}>
          {label}
        </div>
      )}
      {items.map(item => (
        <button
          key={item.id}
          type="button"
          className={styles.field}
          title={item.label}
          data-slot="filter-field"
          onClick={() => onAdd(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/** Uma linha: o nome do campo, o operador, o valor e o remover. */
export function FilterRow({
  label,
  operator,
  value,
  onRemove,
}: {
  label?: string;
  operator: ReactNode;
  value: ReactNode;
  onRemove: () => void;
}) {
  const { t, labels } = useMessages();
  const id = useId();

  return (
    <div role="group" aria-labelledby={id} className={styles.row} data-slot="filter-row">
      <div id={id} className={styles.name} title={label}>
        {label}
      </div>
      <div className={styles.controls}>
        <div className={styles.control}>{operator}</div>
        <div className={styles.control}>{value}</div>
        <Button
          variant="quiet"
          size="icon-sm"
          className={styles.remove}
          aria-label={t(labels.removeFilter)}
          aria-describedby={id}
          onClick={event => {
            event.currentTarget.closest<HTMLElement>('[data-slot="filter-rows"]')?.focus();
            onRemove();
          }}
        >
          <Icon size="sm">
            <X />
          </Icon>
        </Button>
      </div>
    </div>
  );
}
