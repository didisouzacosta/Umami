// Regras do `feedback.css` (E0.5.1): alerta e toast do zen, conferidos contra a L3.1
// (`design/l3-sobreposicoes/README.md`).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const DESKTOP = '@media (min-width: 768px)';
const css = stripCssComments(readSource('src/app/feedback.css'));
// Fora de @media vale para todas as larguras, o celular inclusive.
const [everywhere = '', desktop = ''] = css.split(DESKTOP);

const styleOf = (source: string, ...selectors: string[]) =>
  Object.assign(
    {},
    ...parseCssRules(source)
      .filter(({ selector }) => selectors.includes(selector))
      .map(({ declarations }) => declarations),
  );

const ALERT = ':where([data-slot="alert"])';
const TOAST = ':where([data-slot="toast"])';
const TOASTER = ':where([data-slot="toaster"])';

describe('feedback.css', () => {
  it('vem depois do controls.css no layout', () => {
    const layout = readSource('src/app/layout.tsx');
    const controls = layout.indexOf("'./controls.css'");

    expect(controls).toBeGreaterThan(-1);
    expect(layout.indexOf("'./feedback.css'")).toBeGreaterThan(controls);
  });

  it('tem regras, e todas com especificidade zero', () => {
    const rules = parseCssRules(css);
    expect(rules.length).toBeGreaterThan(0);
    for (const { selector } of rules) {
      expect(selector).toMatch(/^:where\(.+\)(?:::before)?$/);
      expect(selector.replace(/::before$/, '')).not.toContain('::');
    }
  });

  it('não tem cor solta: só tokens', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i);
  });

  // O zen não marca a variante no alerta nem no toast: só a classe diz que é erro.
  it('o zen ainda marca o erro com as classes que o CSS usa', () => {
    const zen = readSource('node_modules/@umami/react-zen/dist/index.mjs');

    expect(zen).toContain('"border-status-error bg-surface text-status-error"');
    expect(zen).toContain('error: "bg-status-error-bg text-status-error-fg"');
    for (const slot of ['alert', 'alert-title', 'toast', 'toaster', 'toast-close']) {
      expect(zen).toContain(`"data-slot": "${slot}"`);
    }
  });
});

describe('alerta', () => {
  it('raio 10, recuo 12/16 e 12 entre o ícone e o texto', () => {
    expect(styleOf(css, ALERT)).toMatchObject({
      gap: 'calc(var(--spacing) * 1) calc(var(--spacing) * 3)',
      padding: 'calc(var(--spacing) * 3) calc(var(--spacing) * 4)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
  });

  it.each([
    ['info', ':where([data-slot="alert"][data-variant="info"])'],
    ['success', ':where([data-slot="alert"][data-variant="success"])'],
    ['warning', ':where([data-slot="alert"][data-variant="warning"])'],
    // O alerta de erro do Form do zen não tem `data-variant`.
    ['error', ':where([data-slot="alert"]:is([data-variant="error"], .border-status-error))'],
  ])('%s: fundo *-bg, sem borda, com o ícone na cor do status', (variant, selector) => {
    expect(styleOf(css, selector)).toMatchObject({
      '--ds-feedback-color': `var(--zen-status-${variant})`,
      'border-width': '0',
      'background-color': `var(--zen-status-${variant}-bg)`,
    });
    expect(styleOf(css, selector)['--ds-feedback-icon']).toMatch(/^var\(--ds-icon-[\w-]+\)$/);
  });

  it('título SemiBold de 14 px em fg, inteiro: quebra linha em vez de cortar', () => {
    expect(styleOf(css, ':where([data-slot="alert-title"])')).toMatchObject({
      display: 'block',
      overflow: 'visible',
      'justify-self': 'start',
      'overflow-wrap': 'anywhere',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-s)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-s--letter-spacing)',
    });
  });

  it('descrição de 13 px em fg-muted', () => {
    expect(styleOf(css, ':where([data-slot="alert-description"])')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });

  it('ações embaixo do texto, com 8 entre elas, quebrando linha quando não cabem', () => {
    expect(styleOf(css, ':where([data-slot="alert-actions"])')).toMatchObject({
      display: 'flex',
      'flex-wrap': 'wrap',
      gap: 'calc(var(--spacing) * 2)',
      'margin-top': 'calc(var(--spacing) * 2)',
      'grid-column': '2',
    });
  });
});

describe('toast', () => {
  it('raised com borda, raio 10 e a sombra das sobreposições, qualquer que seja a variante', () => {
    expect(styleOf(css, TOAST)).toMatchObject({
      gap: 'calc(var(--spacing) * 3)',
      'border-color': 'var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-surface-raised)',
      'box-shadow': 'var(--ds-shadow-overlay)',
      color: 'var(--zen-fg)',
    });
  });

  it('sem variante usa o visual de sucesso; o de erro troca o ícone e a cor', () => {
    expect(styleOf(css, TOAST)).toMatchObject({
      '--ds-feedback-color': 'var(--zen-status-success)',
      '--ds-feedback-icon': 'var(--ds-icon-circle-check)',
    });
    expect(styleOf(css, ':where([data-slot="toast"].bg-status-error-bg)')).toEqual({
      '--ds-feedback-color': 'var(--zen-status-error)',
      '--ds-feedback-icon': 'var(--ds-icon-circle-alert)',
    });
  });

  it('o × tem 32 px', () => {
    const close = styleOf(css, ':where([data-slot="toast"] [data-slot="toast-close"])');
    expect(close.width).toBe('calc(var(--spacing) * 8)');
    expect(close.height).toBe('calc(var(--spacing) * 8)');
  });

  it('no celular: topo, na largura da tela, a 16 px das bordas', () => {
    const toaster = styleOf(everywhere, TOASTER);
    expect(toaster.inset).toBe('calc(var(--spacing) * 4) calc(var(--spacing) * 4) auto');
    expect(toaster['align-items']).toBe('stretch');
    expect(toaster.width).toBeUndefined();
  });

  it('do tablet para cima: canto inferior direito, 380 px, a 16 px das bordas', () => {
    expect(styleOf(desktop, TOASTER)).toMatchObject({
      inset: 'auto calc(var(--spacing) * 4) calc(var(--spacing) * 4) auto',
      width: 'calc(var(--spacing) * 95)',
    });
  });

  it('com movimento reduzido, não desliza', () => {
    const [, reduced = ''] = css.split('@media (prefers-reduced-motion: reduce)');
    expect(styleOf(reduced, ':where([data-slot="toaster"] > *)').transform).toBe('none !important');
  });
});

describe('ícone', () => {
  it('16 px, desenhado pela máscara na cor do status', () => {
    const icon = parseCssRules(css).find(({ selector }) => selector.endsWith('::before'));
    expect(icon?.declarations).toMatchObject({
      width: 'calc(var(--spacing) * 4)',
      height: 'calc(var(--spacing) * 4)',
      'background-color': 'var(--ds-feedback-color)',
      mask: 'var(--ds-feedback-icon) center / contain no-repeat',
    });
  });
});
