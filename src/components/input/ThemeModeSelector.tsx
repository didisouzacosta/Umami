import { ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { getThemeModes, type ThemeMode } from '@/lib/share-form';
import styles from './ThemeModeSelector.module.css';

export type { ThemeMode };

/** O segmentado do ds, com texto: Sistema (com `includeSystem`), Claro e Escuro. */
export function ThemeModeSelector({
  id,
  value,
  onChange,
  includeSystem = false,
}: {
  /** Vem do `FormField`, para o rótulo apontar para o segmentado. */
  id?: string;
  value?: ThemeMode;
  onChange: (value: ThemeMode) => void;
  includeSystem?: boolean;
}) {
  const { t, labels } = useMessages();
  const names: Record<ThemeMode, string> = {
    system: labels.system,
    light: labels.light,
    dark: labels.dark,
  };

  return (
    <ToggleGroup
      id={id}
      className={styles.selector}
      aria-label={t(labels.theme)}
      value={value ? [value] : []}
      onChange={([next]) => {
        // Clicar no que já está escolhido devolve uma lista vazia.
        if (next) {
          onChange(next as ThemeMode);
        }
      }}
    >
      {getThemeModes(includeSystem).map(id => (
        <ToggleGroupItem key={id} id={id} className={styles.option}>
          {t(names[id])}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
