// Sincronia do `theme.css` com o `design/tokens.json` (fonte da verdade, exportada do FigCraft) e
// contraste WCAG AA dos pares da seção 1.1 de `.claude/redesign/sentinel-reference.md` (UMR-75).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, loadColorTokens, type ThemeMode as Theme } from '@/test/design-tokens';

// O vitest roda a partir da raiz do repositório.
const appPath = (file: string) => join(process.cwd(), 'src/app', file);
const read = (file: string) => readFileSync(appPath(file), 'utf8');
const themePath = appPath('theme.css');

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
  // Paleta dos gráficos e da cor das sessões.
  ...Object.fromEntries(
    Array.from({ length: 12 }, (_, index) => [`chart-${index + 1}`, [`--ds-chart-${index + 1}`]]),
  ),
};

// Pares de texto/fundo que precisam de 4,5:1 ou mais (seção 1.1 do sentinel-reference.md).
const CONTRAST_PAIRS: [string, string][] = [
  ['--zen-fg', '--ds-canvas'],
  ['--zen-fg', '--zen-surface'],
  ['--zen-fg-muted', '--zen-surface'],
  ['--zen-fg-muted', '--zen-surface-raised'],
  ['--zen-fg-muted', '--zen-interactive-bg'],
  ['--ds-fg-subtle', '--ds-canvas'],
  ['--ds-fg-subtle', '--zen-surface'],
  ['--ds-fg-subtle', '--zen-surface-raised'],
  ['--ds-fg-subtle', '--ds-sidebar'],
  ['--zen-primary-fg', '--zen-primary'],
  ['--zen-primary-fg', '--ds-accent-hover'],
  ['--ds-accent-text', '--ds-accent-subtle'],
  ['--ds-accent-text', '--zen-surface'],
  // Rótulo do botão danger (E0.3).
  ['--ds-canvas', '--zen-status-error'],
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

const tokens = loadColorTokens();
const themes: Theme[] = ['light', 'dark'];

describe('theme.css', () => {
  it('mapeia todo token de cor do tokens.json', () => {
    expect(Object.keys(tokens.light).sort()).toEqual(Object.keys(TOKEN_VARIABLES).sort());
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
          expect(resolveColor(declarations, variable), variable).toBe(tokens[theme][token]);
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
      `<meta name="theme-color" content="${tokens[theme].canvas}" media="\\(prefers-color-scheme: ${theme}\\)"`,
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

// Medidas do redesign (UMR-76): seções 1.2, 1.4 e 1.8 do sentinel-reference.md e a Fundação do
// FigCraft. Valem para os dois temas, então ficam num bloco `:root` próprio.
describe('theme.css: medidas', () => {
  const css = () => readFileSync(themePath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  // `0.8125rem` → 13, `8px` → 8 (o `html` do global.css fixa 1 rem em 16 px).
  function toPx(value: string | undefined) {
    const match = value?.trim().match(/^(-?[\d.]+)(rem|px)$/);
    if (!match) throw new Error(`medida inválida: ${value}`);
    return Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
  }

  function toMs(value: string | undefined) {
    const match = value?.trim().match(/^([\d.]+)(ms|s)$/);
    if (!match) throw new Error(`duração inválida: ${value}`);
    return Number(match[1]) * (match[2] === 's' ? 1000 : 1);
  }

  const root = () => {
    const declarations = readBlock(css(), [':root']);
    if (!declarations) throw new Error('theme.css sem o bloco :root das medidas');
    return declarations;
  };

  // Propriedades de uma regra cujo seletor é exatamente a lista dada.
  function readRule(source: string, selectors: string[]) {
    const rule = [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(([, selector]) => {
      const list = selector.split(',').map(s => s.trim());
      return list.length === selectors.length && selectors.every(s => list.includes(s));
    });
    if (!rule) return undefined;
    return Object.fromEntries(
      [...rule[2].matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
        name,
        value.trim(),
      ]),
    );
  }

  // Na camada base, para não vencer as classes utilitárias do zen (`font-sans`, `normal-nums`).
  const baseLayer = () => css().match(/@layer base\s*\{([\s\S]*?\})\s*\}/)?.[1] ?? '';

  it('põe o text-sm do zen em 13 px com entrelinha de 18 px (body-s)', () => {
    const declarations = root();
    expect(toPx(declarations['--text-sm'])).toBe(13);
    expect(toPx(declarations['--text-sm--line-height'])).toBe(18);
  });

  // [tamanho, entrelinha, peso, letter-spacing em em]
  const SCALE: Record<string, [number, number, number, number]> = {
    overline: [11, 16, 600, 0.05],
    caption: [12, 16, 400, 0],
    'body-s': [13, 18, 400, 0],
    body: [14, 20, 400, 0],
    'heading-s': [14, 20, 600, 0],
    'heading-m': [16, 24, 600, 0],
    'heading-l': [20, 28, 600, -0.01],
    display: [28, 34, 600, -0.015],
    metric: [28, 32, 600, -0.02],
  };

  it.each(Object.entries(SCALE))(
    '--ds-text-%s tem tamanho, entrelinha, peso e letter-spacing',
    (style, [size, lineHeight, weight, tracking]) => {
      const declarations = root();
      const token = `--ds-text-${style}`;
      expect(toPx(declarations[token]), token).toBe(size);
      expect(toPx(declarations[`${token}--line-height`]), 'line-height').toBe(lineHeight);
      expect(Number(declarations[`${token}--font-weight`]), 'font-weight').toBe(weight);

      const spacing = declarations[`${token}--letter-spacing`]?.match(/^(-?[\d.]+)em$/);
      expect(spacing, 'letter-spacing em em').not.toBeNull();
      expect(Number(spacing?.[1])).toBe(tracking);
    },
  );

  it('usa o text-sm no texto do body (0.8125 rem)', () => {
    const body = readRule(css(), ['body']);
    const size = body?.['font-size'];
    expect(size === 'var(--text-sm)' || toPx(size) === 13, `font-size: ${size}`).toBe(true);
  });

  it('alinha os números em colunas em td, th e [data-numeric]', () => {
    const rule = readRule(baseLayer(), ['td', 'th', '[data-numeric]']);
    expect(rule?.['font-variant-numeric']).toBe('tabular-nums');
  });

  it.each([
    ['--zen-radius', 8],
    ['--radius-sm', 4],
    ['--radius-md', 6],
    ['--radius-lg', 8],
    ['--radius-xl', 12],
    ['--ds-radius-card', 10],
  ])('%s tem %i px', (token, px) => {
    expect(toPx(root()[token])).toBe(px);
  });

  it('dá 150 ms às transições do Tailwind', () => {
    expect(toMs(root()['--default-transition-duration'])).toBe(150);
  });

  // Indicadores de carregamento do zen, do Tailwind e a barra de progresso: parados, parecem travados.
  const SPINNERS = [
    '.zen-spinner-svg',
    '.zen-spinner-fill',
    '.zen-dot',
    '.animate-spin',
    '[data-progress]',
  ];

  it('zera animações e transições com prefers-reduced-motion: reduce', () => {
    const media = css().match(
      /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{([\s\S]*?\})\s*\}/,
    );
    expect(media, 'bloco prefers-reduced-motion').not.toBeNull();

    // O formatador quebra a linha dentro do `:not()`.
    const block = (media?.[1] ?? '').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
    const rule = readRule(block, [
      `*${SPINNERS.map(s => `:not(${s})`).join('')}`,
      '*::before',
      '*::after',
    ]);
    expect(
      rule,
      'regra para *, *::before e *::after, fora os indicadores de carregamento',
    ).toBeDefined();

    // 0,01 ms em vez de 0: o navegador ainda dispara animationend e transitionend.
    for (const property of ['animation-duration', 'transition-duration']) {
      const value = rule?.[property] ?? '';
      expect(value, property).toMatch(/!important$/);
      expect(toMs(value.replace(/\s*!important$/, '')), property).toBeLessThanOrEqual(0.01);
    }
    expect(rule?.['animation-iteration-count']).toMatch(/^1\s*!important$/);
    expect(rule?.['scroll-behavior']).toMatch(/^auto\s*!important$/);
  });

  it('liga a mono do zen à JetBrains Mono (--font-mono)', () => {
    expect(root()['--zen-font-family-mono']).toMatch(/^var\(--font-mono, [\w-]+\),/);
  });

  it('usa a mono em code, kbd, samp e pre', () => {
    const rule = readRule(baseLayer(), ['code', 'kbd', 'samp', 'pre']);
    expect(rule?.['font-family']).toBe('var(--zen-font-family-mono)');
  });
});

describe('layout.tsx: JetBrains Mono', () => {
  const layout = read('layout.tsx');

  it('carrega a JetBrains Mono pelo next/font/google na variável --font-mono', () => {
    expect(layout).toMatch(/import \{[^}]*\bJetBrains_Mono\b[^}]*\} from 'next\/font\/google'/);
    expect(layout).toMatch(/JetBrains_Mono\(\{[^}]*variable: '--font-mono'/);
  });

  it('aplica a variável da mono no <html>', () => {
    const name = layout.match(/const (\w+) = JetBrains_Mono\(/)?.[1];
    expect(name).toBeDefined();
    expect(layout).toMatch(
      new RegExp(`<html[^>]*className=\\{\x60[^\x60]*\\$\\{${name}\\.variable\\}`),
    );
  });
});
