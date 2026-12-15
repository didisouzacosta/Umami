import { Button, Icon, Row } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { useMessages } from '@/components/hooks';
import { Monitor, Moon, Sun } from '@/components/icons';

export type ThemeMode = 'light' | 'dark' | 'system';

export function ThemeModeSelector({
  value,
  onChange,
  includeSystem = false,
}: {
  value?: ThemeMode;
  onChange: (value: ThemeMode) => void;
  includeSystem?: boolean;
}) {
  const { t, labels } = useMessages();
  const options: { id: ThemeMode; icon: ReactNode; label: string }[] = [
    { id: 'light', icon: <Sun />, label: t(labels.light) },
    ...(includeSystem
      ? [{ id: 'system' as const, icon: <Monitor />, label: t(labels.system) }]
      : []),
    { id: 'dark', icon: <Moon />, label: t(labels.dark) },
  ];

  return (
    <Row gap>
      {options.map(({ id, icon, label }) => (
        <Button
          key={id}
          variant={value === id ? 'primary' : undefined}
          onPress={() => onChange(id)}
          aria-label={label}
        >
          <Icon>{icon}</Icon>
        </Button>
      ))}
    </Row>
  );
}
