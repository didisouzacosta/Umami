// Regras do `menus.css` (E0.5.2): menu, tooltip, popover e gaveta do zen, conferidos contra a L3.3
// (`design/l3-sobreposicoes/README.md`).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const css = stripCssComments(readSource('src/app/menus.css'));
const rules = parseCssRules(css);

const styleOf = (selector: string) =>
  Object.assign(
    {},
    ...rules.filter(rule => rule.selector === selector).map(rule => rule.declarations),
  );
const positionOf = (selector: string) => rules.findIndex(rule => rule.selector === selector);

const MENU = ':where([data-slot="menu-content"])';
const ITEM = ':where([data-slot="menu-item"])';
const ITEM_ACTIVE =
  ':where([data-slot="menu-item"]:is([data-highlighted], [data-popup-open], :focus-visible))';
const DANGER = ':where([data-slot="menu-item"][data-variant="danger"])';
const DANGER_ACTIVE =
  ':where([data-slot="menu-item"][data-variant="danger"]:is([data-highlighted], :focus-visible))';
const DISABLED = ':where([data-slot="menu-item"][data-disabled])';
// O do tráfego semanal tem fundo próprio; o de Jornadas é o único com seta.
const TOOLTIP = '[data-slot="tooltip"]:not(.bg-transparent, :has(> [data-slot="tooltip-arrow"]))';
const POPOVER = ':where([data-slot="popover"])';
const SHEET = ':where([data-slot="sheet"][data-side="left"])';

const FRAME = {
  border: '1px solid var(--zen-border)',
  'corner-shape': 'var(--ds-corner-shape)',
  'background-color': 'var(--zen-surface-raised)',
  'box-shadow': 'var(--ds-shadow-overlay)',
};

describe('menus.css', () => {
  it('vem depois do controls.css no layout', () => {
    const layout = readSource('src/app/layout.tsx');
    const controls = layout.indexOf("'./controls.css'");

    expect(controls).toBeGreaterThan(-1);
    expect(layout.indexOf("'./menus.css'")).toBeGreaterThan(controls);
  });

  it('tem regras, e todas com especificidade zero', () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const { selector } of rules) {
      expect(selector).toMatch(/^:where\(.+\)$/);
    }
  });

  it('não tem cor nem medida solta: só tokens', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i);
    expect(css.replace(/\b1px\b/g, '')).not.toMatch(/\b\d*\.?\d+(?:px|rem|em)\b/);
  });

  it('nenhum menu passa do espaço livre da tela, nem com altura no `style`', () => {
    // O `FieldFilters` e o `PropertyFilters` (E0.6) põem `maxHeight: calc(100vh - 2rem)` no menu.
    expect(styleOf(MENU)['max-height']).toBe(
      'min(var(--menu-max-height, 100dvh), var(--available-height, 100dvh)) !important',
    );
  });

  it('o zen ainda marca as peças como o CSS espera', () => {
    const zen = readSource('node_modules/@umami/react-zen/dist/index.mjs');

    for (const slot of [
      'menu-content',
      'menu-item',
      'menu-group',
      'menu-separator',
      'popover',
      'tooltip',
      'tooltip-arrow',
      'sheet',
      'sheet-backdrop',
    ]) {
      expect(zen).toContain(`"data-slot": "${slot}"`);
    }
    // O título da seção não tem `data-slot`: só a classe diz qual é.
    expect(zen).toContain('className: "text-sm font-bold px-2 py-1.5"');
  });
});

describe('menu', () => {
  it('painel raised com borda, raio 10, recuo 4 e 200 px no mínimo', () => {
    expect(styleOf(MENU)).toMatchObject({
      ...FRAME,
      'min-width': 'calc(var(--spacing) * 50)',
      padding: 'calc(var(--spacing) * 1)',
      'border-radius': 'var(--ds-radius-card)',
    });
  });

  it('nunca passa da largura que sobra na tela', () => {
    expect(styleOf(MENU)['max-width']).toContain('var(--available-width');
  });

  it('item de 32 px, raio 6, recuo 8 e 8 entre o ícone e o rótulo', () => {
    expect(styleOf(ITEM)).toMatchObject({
      'min-height': 'calc(var(--spacing) * 8)',
      padding: 'calc(var(--spacing) * 1.75) calc(var(--spacing) * 2)',
      'border-radius': 'var(--radius-md)',
      'corner-shape': 'var(--ds-corner-shape)',
      'font-weight': 'var(--ds-text-body-s--font-weight)',
    });
    expect(
      styleOf(
        ':where([data-slot="menu-item"] > :first-child, [data-slot="menu-item"] > :first-child > div:only-child)',
      ),
    ).toMatchObject({ gap: 'calc(var(--spacing) * 2)' });
  });

  it('hover e foco do teclado pintam o item do mesmo jeito', () => {
    expect(styleOf(ITEM_ACTIVE)).toEqual({ 'background-color': 'var(--zen-interactive-bg)' });
  });

  it('destrutivo em vermelho, com o fundo de erro no realce', () => {
    expect(styleOf(DANGER)).toEqual({ color: 'var(--zen-status-error)' });
    expect(styleOf(DANGER_ACTIVE)).toEqual({ 'background-color': 'var(--zen-status-error-bg)' });
    expect(positionOf(DANGER_ACTIVE)).toBeGreaterThan(positionOf(ITEM_ACTIVE));
  });

  it('desabilitado vence o destrutivo', () => {
    expect(styleOf(DISABLED)).toMatchObject({ color: 'var(--ds-fg-subtle)' });
    expect(positionOf(DISABLED)).toBeGreaterThan(positionOf(DANGER_ACTIVE));
  });

  it('seta do submenu apagada e marca de selecionado no destaque', () => {
    const trailing = ':where([data-slot="menu-item"] > :last-child:not(:first-child))';
    const check = ':where([data-slot="menu-item"][data-selected] > :last-child:not(:first-child))';

    expect(styleOf(trailing)).toMatchObject({ color: 'var(--ds-fg-subtle)' });
    expect(styleOf(check)).toEqual({ color: 'var(--ds-accent-text)' });
    expect(positionOf(check)).toBeGreaterThan(positionOf(trailing));
  });

  // O zen prende o submenu a 4 px do item, por cima da borda do painel: faltam o recuo e a borda.
  it('submenu a 4 px do painel, com o primeiro item na altura do que o abre', () => {
    const inset = 'calc(var(--spacing) * 1 + 1px)';
    const submenu = '[data-slot="menu-content"][data-nested]';

    expect(styleOf(`:where(${submenu}:is([data-side="inline-end"], [data-side="right"]))`)).toEqual(
      {
        'margin-left': inset,
      },
    );
    expect(
      styleOf(`:where(${submenu}:is([data-side="inline-start"], [data-side="left"]))`),
    ).toEqual({ 'margin-right': inset });
    const beside = `${submenu}:not([data-side="top"], [data-side="bottom"])`;
    expect(styleOf(`:where(${beside}[data-align="start"])`)).toEqual({
      'margin-top': `calc(-1 * (var(--spacing) * 1 + 1px))`,
    });
    expect(styleOf(`:where(${beside}[data-align="end"])`)).toEqual({
      'margin-bottom': `calc(-1 * (var(--spacing) * 1 + 1px))`,
    });
  });

  it('título de seção em overline', () => {
    expect(styleOf(':where([data-slot="menu-group"] > .font-bold:first-child)')).toMatchObject({
      color: 'var(--ds-fg-subtle)',
      'font-size': 'var(--ds-text-overline)',
      'font-weight': 'var(--ds-text-overline--font-weight)',
      'letter-spacing': 'var(--ds-text-overline--letter-spacing)',
      'line-height': 'var(--ds-text-overline--line-height)',
      'text-transform': 'uppercase',
    });
  });

  it('separador de 1 px com 4 em cima e embaixo', () => {
    expect(styleOf(':where([data-slot="menu-separator"])')).toMatchObject({
      margin: 'calc(var(--spacing) * 1) 0',
      'background-color': 'var(--zen-border)',
    });
  });
});

describe('tooltip e popover', () => {
  it('tooltip: fundo fg, 12 px, recuo 8/4 e raio 6, fora os que têm visual próprio', () => {
    expect(styleOf(`:where(${TOOLTIP})`)).toMatchObject({
      padding: 'calc(var(--spacing) * 1) calc(var(--spacing) * 2)',
      'border-radius': 'var(--radius-md)',
      'background-color': 'var(--zen-fg)',
      color: 'var(--zen-surface)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
    for (const { selector } of rules) {
      if (selector.includes('"tooltip"')) expect(selector).toContain(TOOLTIP);
    }
  });

  it('os tooltips próprios do tráfego semanal e das anotações não ganham fundo duplo', () => {
    expect(readSource('src/components/metrics/WeeklyTraffic.tsx')).toMatch(
      /<Tooltip[^>]*className="bg-transparent p-0"/,
    );

    // O das anotações zera fundo e recuo no CSS Module, que vence o `:where()` daqui.
    expect(readSource('src/components/charts/ChartAnnotationMarkers.tsx')).toMatch(
      /<Tooltip[^>]*className=\{styles\.tooltip\}/,
    );
    const module = parseCssRules(
      stripCssComments(readSource('src/components/charts/ChartAnnotationMarkers.module.css')),
    );
    expect(module.find(rule => rule.selector === '.tooltip')?.declarations).toMatchObject({
      padding: '0',
      'background-color': 'transparent',
    });
  });

  it('popover: raised com borda, raio 10 e recuo 16', () => {
    expect(styleOf(POPOVER)).toMatchObject({
      ...FRAME,
      padding: 'calc(var(--spacing) * 4)',
      'border-radius': 'var(--ds-radius-card)',
    });
  });

  it('popover com 320 px, menos quando quem usa deixa a largura livre', () => {
    expect(styleOf(':where([data-slot="popover"]:not(.w-auto))')).toEqual({
      width: 'calc(var(--spacing) * 80)',
    });
  });

  // O zen já põe 4 px; a margem completa os 8, e o Base UI a conta ao procurar espaço na tela.
  it.each([
    ['top', 'bottom'],
    ['bottom', 'top'],
    ['left', 'right'],
    ['right', 'left'],
  ])('aberto em %s, completa os 8 px do gatilho', (side, margin) => {
    expect(
      styleOf(
        `:where([data-slot="popover"][data-side="${side}"], ${TOOLTIP}[data-side="${side}"])`,
      ),
    ).toEqual({ [`margin-${margin}`]: 'calc(var(--spacing) * 1)' });
  });

  it('nenhum popover soma outro espaço aos 8 px', () => {
    for (const file of [
      'src/app/(main)/websites/[websiteId]/events/EventsTable.tsx',
      'src/app/(main)/websites/[websiteId]/sessions/SessionActivity.tsx',
    ]) {
      expect(readSource(file)).toContain('<Popover');
      expect(readSource(file)).not.toContain('sideOffset');
    }
  });
});

describe('gaveta', () => {
  it('raised com borda, raio 18 só nos cantos da direita', () => {
    expect(styleOf(SHEET)).toMatchObject({
      ...FRAME,
      padding: '0',
      'border-radius': '0 var(--ds-radius-sheet) var(--ds-radius-sheet) 0',
    });
  });

  it('cabeçalho de 64 px com o título em heading-m', () => {
    expect(styleOf(':where([data-slot="sheet-header"])')).toMatchObject({
      height: 'calc(var(--spacing) * 16)',
      padding: '0 calc(var(--spacing) * 4) 0 calc(var(--spacing) * 6)',
    });
    expect(styleOf(':where([data-slot="sheet-title"])')).toMatchObject({
      'font-size': 'var(--ds-text-heading-m)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
      'line-height': 'var(--ds-text-heading-m--line-height)',
    });
  });

  it('o conteúdo rola por dentro, com o cabeçalho parado', () => {
    expect(styleOf(':where([data-slot="sheet-body"])')).toMatchObject({
      flex: '1',
      'min-height': '0',
      'overflow-y': 'auto',
    });
  });

  it('fundo escurecido com o token', () => {
    expect(styleOf(':where([data-slot="sheet-backdrop"])')).toEqual({
      'background-color': 'var(--ds-backdrop)',
    });
  });
});
