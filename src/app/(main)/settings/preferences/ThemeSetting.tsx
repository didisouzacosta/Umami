import { useTheme } from '@umami/react-zen';
import { ThemeModeSelector } from '@/components/input/ThemeModeSelector';

export function ThemeSetting() {
  const { theme, setTheme } = useTheme();

  // O segmentado ocupa a largura do pai: aqui, a mesma dos selects ao lado (E7.1 redesenha a tela).
  return (
    <div style={{ width: 'min(calc(var(--spacing) * 62.5), 100%)' }}>
      <ThemeModeSelector value={theme} onChange={value => setTheme(value as 'light' | 'dark')} />
    </div>
  );
}
