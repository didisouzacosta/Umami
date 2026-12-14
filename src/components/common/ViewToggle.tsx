import { Icon, ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { LayoutGrid, Menu } from '@/components/icons';
import type { DisplayMode } from '@/lib/table-cards';
import styles from './ViewToggle.module.css';

export interface ViewToggleProps {
  value: DisplayMode;
  onChange: (value: DisplayMode) => void;
}

/** Troca entre tabela e cartões nas listas. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const { t, labels } = useMessages();

  const items = [
    { id: 'table', label: t(labels.switchToTableView), icon: <Menu /> },
    { id: 'cards', label: t(labels.switchToCardView), icon: <LayoutGrid /> },
  ];

  const handleChange = ([next]: string[]) => {
    // Clicar no item já escolhido devolve uma lista vazia.
    if (next === 'table' || next === 'cards') {
      onChange(next);
    }
  };

  return (
    <ToggleGroup value={[value]} onChange={handleChange}>
      {items.map(({ id, label, icon }) => (
        <ToggleGroupItem key={id} id={id} className={styles.item} aria-label={label} title={label}>
          <Icon size="sm">{icon}</Icon>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
