// Sincronia do `theme.css` com o `design/tokens.json` (fonte da verdade, exportada do FigCraft) e
// contraste WCAG AA dos pares da seção 1.1 de `.claude/redesign/sentinel-reference.md` (UMR-75).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, readColorTokens } from '@/test/design-tokens';

// O vitest roda a partir da raiz do repositório.
const appPath = (file: string) => join(process.cwd(), 'src/app', file);
const read = (file: string) => readFileSync(appPath(file), 'utf8');
const themePath = appPath('theme.css');

type Theme = 'light' | 'dark';

// Seletores que o zen 0.255 usa para os tokens; o theme.css sobrescreve os quatro.
const SELECTORS: Record<Theme, string[]> = {
  light: [':root', '[data-theme="light"]'],
  dark: ['[data-theme="dark"]', '.dark'],
};

// Token do FigCraft → variáveis CSS que recebem a cor (mapeamento de `design-system.md`).
const TOKEN_VARIABLES: Record<string, string[]> = {
  canvas: ['--ds-canvas', '--zen-surface-sunken'],
  surface: ['--zen-surface', '--zen-focus-offset'],
  raised: ['--zen-surface-raised', '--zen-surface-overlay'],
  subtle: ['--zen-interactive-bg'],
  sidebar: ['--ds-sidebar'],
  border: ['--zen-border', '--zen-border-muted', '--zen-interactive-bg-hover'],
  'border-strong': ['--zen-border-strong', '--zen-interactive-bg-pressed'],
  fg: ['--zen-fg'],
  'fg-muted': ['--zen-fg-muted'],
  'fg-subtle': ['--ds-fg-subtle'],
  accent: ['--zen-primary', '--zen-focus-ring'],
  'accent-hover': ['--ds-accent-hover'],
  'accent-subtle': ['--ds-accent-subtle'],
  'accent-fg': ['--zen-primary-fg'],
  'accent-text': ['--ds-accent-text'],
  error: ['--zen-status-error', '--zen-status-error-fg'],
  'error-bg': ['--zen-status-error-bg'],
  warning: ['--zen-status-warning', '--zen-status-warning-fg'],
  'warning-bg': ['--zen-status-warning-bg'],
  info: ['--zen-status-info', '--zen-status-info-fg'],
  'info-bg': ['--zen-status-info-bg'],
  success: ['--zen-status-success', '--zen-status-success-fg'],
  'success-bg': ['--zen-status-success-bg'],
  backdrop: ['--ds-backdrop'],
  'shadow-overlay': ['--ds-shadow-overlay', '--zen-shadow'],
};

// Pares de texto/fundo que precisam de 4,5:1 ou mais (seção 1.1 do sentinel-reference.md).
const CONTRAST_PAIRS: [string, string][] = [
  ['--zen-fg', '--ds-canvas'],
  ['--zen-fg', '--zen-surface'],
  ['--zen-fg-muted', '--zen-surface'],
  ['--zen-fg-muted', '--zen-surface-raised'],
  ['--ds-fg-subtle', '--ds-canvas'],
  ['--ds-fg-subtle', '--zen-surface'],
  ['--ds-fg-subtle', '--zen-surface-raised'],
  ['--ds-fg-subtle', '--ds-sidebar'],
  ['--zen-primary-fg', '--zen-primary'],
  ['--zen-primary-fg', '--ds-accent-hover'],
  ['--ds-accent-text', '--ds-accent-subtle'],
  ['--ds-accent-text', '--zen-surface'],
  ['--zen-status-error-fg', '--zen-status-error-bg'],
  ['--zen-status-warning-fg', '--zen-status-warning-bg'],
  ['--zen-status-info-fg', '--zen-status-info-bg'],
  ['--zen-status-success-fg', '--zen-status-success-bg'],
];

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi;

// Declarações `--nome: valor` do bloco cujo seletor é exatamente a lista dada.
function readBlock(css: string, selectors: string[]) {
  const blocks = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const block = blocks.find(([, selector]) => {
    const list = selector.split(',').map(s => s.trim());
    return list.length === selectors.length && selectors.every(s => list.includes(s));
  });
  if (!block) return undefined;

  return Object.fromEntries(
    [...block[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim(),
    ]),
  );
}

// Resolve `var(--x)` dentro do próprio bloco e devolve a única cor hex do valor, em minúsculas.
function resolveColor(declarations: Record<string, string>, name: string, depth = 0): string {
  const value = declarations[name];
  if (value === undefined) throw new Error(`${name} não está no theme.css`);

  const reference = value.match(/^var\((--[\w-]+)\)$/);
  if (reference && depth < 10) return resolveColor(declarations, reference[1], depth + 1);

  const colors = value.match(HEX) ?? [];
  if (colors.length !== 1) throw new Error(`${name} deveria ter uma única cor hex: ${value}`);
  return colors[0].toLowerCase();
}

function loadTheme(theme: Theme) {
  if (!existsSync(themePath)) throw new Error('src/app/theme.css não existe');
  const declarations = readBlock(readFileSync(themePath, 'utf8'), SELECTORS[theme]);
  if (!declarations) throw new Error(`theme.css sem o bloco ${SELECTORS[theme].join(', ')}`);
  return declarations;
}

function blockIndex(selectors: string[]) {
  const css = readFileSync(themePath, 'utf8');
  return css.indexOf(`${selectors.join(',\n')} {`);
}

const tokens = readColorTokens();
const themes: Theme[] = ['light', 'dark'];

describe('theme.css', () => {
  it('mapeia todo token de cor do tokens.json, fora os dos gráficos', () => {
    const semantic = Object.keys(tokens).filter(name => !name.startsWith('chart-'));
    expect(semantic.sort()).toEqual(Object.keys(TOKEN_VARIABLES).sort());
  });

  // `:root` e `[data-theme="dark"]` têm a mesma especificidade: o escuro precisa vir depois.
  it('declara o tema escuro depois do claro', () => {
    const light = blockIndex(SELECTORS.light);
    expect(light).toBeGreaterThan(-1);
    expect(blockIndex(SELECTORS.dark)).toBeGreaterThan(light);
  });

  it('dá ao hover e ao pressionado dos controles cores diferentes da base', () => {
    for (const theme of themes) {
      const declarations = loadTheme(theme);
      const steps = [
        '--zen-interactive-bg',
        '--zen-interactive-bg-hover',
        '--zen-interactive-bg-pressed',
      ];
      const colors = steps.map(step => resolveColor(declarations, step));
      expect(new Set(colors).size, theme).toBe(3);
    }
  });

  describe.each(themes)('tema %s', theme => {
    it('tem o bloco com os seletores do zen', () => {
      expect(() => loadTheme(theme)).not.toThrow();
    });

    it.each(Object.entries(TOKEN_VARIABLES))(
      '%s tem o valor do tokens.json',
      (token, variables) => {
        const declarations = loadTheme(theme);
        for (const variable of variables) {
          expect(resolveColor(declarations, variable), variable).toBe(tokens[token][theme]);
        }
      },
    );

    it.each(CONTRAST_PAIRS)('%s sobre %s tem contraste AA (4,5:1)', (foreground, background) => {
      const declarations = loadTheme(theme);
      const ratio = contrastRatio(
        resolveColor(declarations, foreground),
        resolveColor(declarations, background),
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });
});

describe('global.css', () => {
  const globalCss = read('global.css');

  it('não sobrescreve mais o accent do zen', () => {
    expect(globalCss).not.toMatch(/--zen-primary/);
  });

  it('pinta o fundo da página com o canvas', () => {
    expect(globalCss).toMatch(/background-color:\s*var\(--ds-canvas\)/);
  });
});

describe('layout.tsx', () => {
  const layout = read('layout.tsx');

  it('importa o theme.css depois do zen e do global.css', () => {
    const zen = layout.indexOf("'@umami/react-zen/styles.full.css'");
    const global = layout.indexOf("'./global.css'");
    const theme = layout.indexOf("'./theme.css'");

    expect(zen).toBeGreaterThan(-1);
    expect(global).toBeGreaterThan(zen);
    expect(theme).toBeGreaterThan(global);
  });

  it.each(themes)('usa o canvas no theme-color do tema %s', theme => {
    const meta = new RegExp(
      `<meta name="theme-color" content="${tokens.canvas[theme]}" media="\\(prefers-color-scheme: ${theme}\\)"`,
    );
    expect(layout).toMatch(meta);
  });
});

describe('TopNav', () => {
  const topNav = readFileSync(join(process.cwd(), 'src/app/(main)/TopNav.tsx'), 'utf8');

  // O fundo da página passou a ser o canvas; a barra e o degradê acompanham.
  it('pinta a barra e o degradê com o canvas', () => {
    expect(topNav).not.toMatch(/surface-raised/);
    expect(topNav).toMatch(/backgroundColor: 'var\(--ds-canvas\)'/);
    expect(topNav).toMatch(/linear-gradient\(to bottom, var\(--ds-canvas\), transparent\)/);
  });
});
