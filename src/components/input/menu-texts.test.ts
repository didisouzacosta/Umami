import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';

// E1.2.1 (UMR-177): textos do menu do usuário, do menu do time e do seletor de tema.
const dir = join(process.cwd(), 'public/intl/messages');
const read = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8')).label;
const source = (file: string) =>
  readFileSync(join(process.cwd(), 'src/components/input', file), 'utf8');

describe('textos do menu e do tema', () => {
  it('as chaves novas existem nos 54 idiomas', () => {
    expect(labels.light).toBe('label.light');
    expect(labels.dark).toBe('label.dark');
    expect(labels.system).toBe('label.system');
    expect(labels.manageTeams).toBe('label.manage-teams');

    const files = readdirSync(dir).filter(file => file.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const file of files) {
      for (const key of ['light', 'dark', 'system', 'manage-teams']) {
        expect(read(file)[key], `${file} ${key}`).toBeTruthy();
      }
    }
    expect(read('pt-BR.json')).toMatchObject({
      light: 'Claro',
      dark: 'Escuro',
      system: 'Sistema',
      'manage-teams': 'Gerenciar equipes',
    });
    expect(read('en-US.json')).toMatchObject({
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      'manage-teams': 'Manage teams',
    });
  });

  it('o seletor de tema não tem texto fixo', () => {
    const code = source('ThemeModeSelector.tsx');

    expect(code).not.toMatch(/label: '(Light|Dark|System)'/);
    expect(code).toContain('labels.light');
    expect(code).toContain('labels.dark');
    expect(code).toContain('labels.system');
  });
});
