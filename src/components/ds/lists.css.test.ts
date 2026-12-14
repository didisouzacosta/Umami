// Lista do painel, abas e rótulo com valor (E0.4.3), conferidos contra a L2.2 e a L2.3.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const LIST = 'src/components/metrics/ListTable.module.css';
const DETAILS = 'src/components/ds/Details.module.css';
const CONTROLS = 'src/app/controls.css';

const load = (path: string) => {
  const rules = parseCssRules(readSource(path));
  return (selector: string) =>
    Object.assign(
      {},
      ...rules
        .filter(rule => rule.selector === selector || rule.selector.split(', ').includes(selector))
        .map(rule => rule.declarations),
    );
};
const list = load(LIST);
const details = load(DETAILS);
const controls = load(CONTROLS);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of [LIST, DETAILS]) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('lista do painel', () => {
  it('linha de 32 px, raio 6 e 8 px de recuo, com hover em subtle', () => {
    expect(list('.row')).toMatchObject({
      'min-height': 'calc(var(--spacing) * 8)',
      'padding-inline': 'calc(var(--spacing) * 2)',
      'border-radius': 'var(--radius-md)',
      'font-size': 'var(--ds-text-body-s)',
    });
    expect(list('.row:hover')['background-color']).toBe('var(--zen-interactive-bg)');
  });

  it('a barra accent-subtle fica atrás do texto e acima do hover', () => {
    expect(list('.row').isolation).toBe('isolate');
    expect(list('.bar')).toMatchObject({
      position: 'absolute',
      'z-index': '-1',
      'background-color': 'var(--ds-accent-subtle)',
      'border-radius': 'var(--radius-md)',
    });
  });

  it('cabeçalho 12 px SemiBold em fg-muted', () => {
    expect(list('.header')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
    });
  });

  it('valor SemiBold e porcentagem em fg-muted, à direita', () => {
    expect(list('.value')['font-weight']).toBe('600');
    expect(list('.percent')).toMatchObject({ color: 'var(--zen-fg-muted)', 'text-align': 'end' });
  });

  it('o rótulo encolhe com reticências, sem empurrar os números', () => {
    expect(list('.label')).toMatchObject({ flex: '1', 'min-width': '0', overflow: 'hidden' });
    expect(list('.label :is(img, svg)')).toMatchObject({ 'flex-shrink': '0', 'max-width': 'none' });
    expect(list('.value')['flex-shrink']).toBe('0');
    expect(list('.percent')['flex-shrink']).toBe('0');
  });
});

describe('abas', () => {
  const LINE = '[data-slot="tabs-list"][data-variant="line"][data-orientation="horizontal"]';
  const TAB = `${LINE} .tab`;

  it('o espaço vem do recuo de 12 px de cada aba, com 40 px de altura', () => {
    expect(controls(`:where(${LINE})`).gap).toBe('0');
    expect(controls(`:where(${TAB})`)).toMatchObject({
      height: 'calc(var(--spacing) * 10)',
      'padding-inline': 'calc(var(--spacing) * 3)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'font-weight': '600',
    });
  });

  it('fg no hover e na selecionada', () => {
    expect(controls(`:where(${TAB}:is(:hover, [data-active]))`).color).toBe('var(--zen-fg)');
  });

  it('anel de foco com raio 8', () => {
    expect(controls(`:where(${TAB}:focus-visible)`)).toMatchObject({
      'border-radius': 'var(--radius-lg)',
      'box-shadow': expect.stringContaining('var(--zen-focus-ring)'),
    });
  });

  it('sem largura para todas, quebram linha, e o traço acompanha a aba', () => {
    expect(controls(`:where(${LINE})`)['flex-wrap']).toBe('wrap');
    expect(controls(`:where(${LINE} [data-slot="tabs-indicator"])`)).toMatchObject({
      bottom: 'auto',
      top: 'calc(var(--active-tab-top) + var(--active-tab-height) - 2px)',
    });
  });
});

describe('rótulo e valor', () => {
  it('rótulo 12 px em fg-muted sobre o valor 13 px, com 4 px entre eles', () => {
    expect(details('.detail').gap).toBe('var(--spacing)');
    expect(details('.detail > dt')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
    });
    expect(details('.detail > dd')).toMatchObject({
      'font-size': 'var(--ds-text-body-s)',
      'overflow-wrap': 'anywhere',
    });
  });

  it('duas colunas no estreito e três quando cabe, com 24 px entre elas', () => {
    const css = stripCssComments(readSource(DETAILS));
    expect(css).toMatch(/\.details\s*{[^}]*repeat\(2, minmax\(0, 1fr\)\)/);
    expect(css).toMatch(/@media[^{]*768px[^{]*{\s*\.details\s*{[^}]*repeat\(3, minmax\(0, 1fr\)\)/);
    expect(css).toMatch(/\.details\s*{[^}]*gap: calc\(var\(--spacing\) \* 6\)/);
  });
});
