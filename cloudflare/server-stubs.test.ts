import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { enUS } from 'date-fns/locale/en-US';
import { describe, expect, it } from 'vitest';
import { serverStubAliases } from './server-stubs.mjs';
import * as dateLocales from './stubs/date-fns-locale.js';
import Chart from './stubs/chart.js';
import RRWebPlayer from './stubs/rrweb-player.js';

const root = path.resolve(__dirname, '..');

/** Os nomes que um arquivo do app importa de um módulo (`import { a, b } from 'mod'`). */
function importedNames(file: string, from: string) {
  const source = readFileSync(path.join(root, file), 'utf8');
  const escaped = from.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  const match = source.match(new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*'${escaped}'`));
  if (!match) throw new Error(`${file} não importa nada de ${from}`);
  return match[1]
    .split(',')
    .map(name => name.trim().replace(/^type\s+/, ''))
    .filter(Boolean);
}

describe('serverStubAliases', () => {
  it('troca chart.js, o adaptador de datas e o rrweb-player por stubs no servidor', () => {
    const aliases = serverStubAliases({ defaultLocale: '' });
    expect(aliases['chart.js$']).toMatch(/cloudflare\/stubs\/chart\.js$/);
    expect(aliases['chart.js/auto$']).toMatch(/cloudflare\/stubs\/chart\.js$/);
    expect(aliases['chartjs-adapter-date-fns$']).toMatch(/cloudflare\/stubs\/empty\.js$/);
    expect(aliases['rrweb-player$']).toMatch(/cloudflare\/stubs\/rrweb-player\.js$/);
  });

  it('só troca os locales do date-fns quando o servidor renderiza em inglês', () => {
    expect(serverStubAliases({ defaultLocale: '' })['date-fns/locale$']).toMatch(
      /cloudflare\/stubs\/date-fns-locale\.js$/,
    );
    expect(serverStubAliases({ defaultLocale: 'en-US' })['date-fns/locale$']).toBeDefined();
    expect(serverStubAliases({ defaultLocale: 'pt-BR' })['date-fns/locale$']).toBeUndefined();
  });
});

/** Arquivos do app (sem testes) que importam de `date-fns/locale`. */
function filesImportingLocales(dir = path.join(root, 'src')): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return filesImportingLocales(full);
    if (!/\.(ts|tsx|js|mjs)$/.test(entry.name) || /\.test\./.test(entry.name)) return [];
    return readFileSync(full, 'utf8').includes("from 'date-fns/locale'")
      ? [path.relative(root, full)]
      : [];
  });
}

describe('stub de date-fns/locale', () => {
  it('exporta, como inglês, todos os locales que o app importa', () => {
    const files = filesImportingLocales();
    expect(files).toContain('src/lib/lang.ts');
    const names = files.flatMap(file => importedNames(file, 'date-fns/locale'));
    expect(names.length).toBeGreaterThan(40);
    const locales: Record<string, unknown> = { ...dateLocales };
    for (const name of names) {
      expect(locales[name], name).toBe(enUS);
    }
  });
});

describe('stub de chart.js', () => {
  it('aceita a configuração de nível superior do Chart.tsx', () => {
    expect(() => {
      Chart.defaults.font.family = 'Inter';
    }).not.toThrow();
  });

  it('recusa criar um gráfico no servidor', () => {
    expect(() => new Chart()).toThrow(/servidor/);
  });
});

describe('stub de rrweb-player', () => {
  it('recusa criar o player no servidor', () => {
    expect(() => new RRWebPlayer()).toThrow(/servidor/);
  });
});
