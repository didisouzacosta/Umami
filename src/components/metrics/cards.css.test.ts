// Cartão, cartão de métrica e variação (E0.4.1), conferidos contra a L2.1 e a L1.4.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const load = (path: string) => {
  const rules = parseCssRules(readSource(path));
  return (selector: string) =>
    Object.assign(
      {},
      ...rules
        .filter(rule => rule.selector.split(', ').includes(selector))
        .map(rule => rule.declarations),
    );
};

const FILES = {
  panel: 'src/components/common/Panel.module.css',
  card: 'src/components/metrics/MetricCard.module.css',
  bar: 'src/components/metrics/MetricsBar.module.css',
  change: 'src/components/metrics/ChangeLabel.module.css',
};
const panel = load(FILES.panel);
const card = load(FILES.card);
const bar = load(FILES.bar);
const change = load(FILES.change);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of Object.values(FILES)) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('cartão', () => {
  it('raio 10, título 14 px SemiBold e descrição 13 px em fg-muted', () => {
    expect(panel('.panel')).toMatchObject({
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
    expect(panel('.title')).toMatchObject({
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': '600',
    });
    expect(panel('.description')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });

  it('as ferramentas não encolhem; o título quebra linha', () => {
    expect(panel('.tools')).toMatchObject({ 'flex-shrink': '0' });
    expect(panel('.heading')).toMatchObject({ 'min-width': '0', 'overflow-wrap': 'anywhere' });
  });

  it('em tela cheia não tem canto nem borda', () => {
    expect(panel('.fullscreen')).toMatchObject({ 'border-radius': '0', border: 'none' });
  });
});

describe('cartão de métrica', () => {
  it('rótulo 12 px em fg-muted e valor 28 px SemiBold', () => {
    expect(card('.label')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
    });
    expect(card('.value')).toMatchObject({
      'font-size': 'var(--ds-text-metric)',
      'font-weight': '600',
      'letter-spacing': 'var(--ds-text-metric--letter-spacing)',
    });
  });

  it('valor e rótulo longos quebram linha em vez de serem cortados', () => {
    for (const selector of ['.label', '.value']) {
      expect(card(selector)).toMatchObject({ 'overflow-wrap': 'anywhere' });
    }
  });

  it('hover em subtle; selecionado em accent-subtle com rótulo em accent-text', () => {
    expect(card('.clickable:hover')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
    });
    expect(card('.clickable.selected')).toMatchObject({
      'background-color': 'var(--ds-accent-subtle)',
    });
    // Na barra a borda é a divisória, que não muda.
    expect(card('.bordered.clickable:hover')).toEqual({
      'border-color': 'var(--zen-border-strong)',
    });
    expect(card('.bordered.clickable.selected')).toEqual({ 'border-color': 'var(--zen-primary)' });
    expect(card('.selected .label')).toMatchObject({ color: 'var(--ds-accent-text)' });
  });

  it('foco: anel por fora no cartão solto e por dentro na barra, que recorta', () => {
    expect(card('.bordered.clickable:focus-visible')['box-shadow']).toContain(
      '0 0 0 4px var(--zen-focus-ring)',
    );
    expect(card('.clickable:focus-visible')['box-shadow']).toBe(
      'inset 0 0 0 2px var(--zen-focus-ring)',
    );
  });

  it('a barra não encolhe numa coluna com altura limitada, o que cortaria os valores', () => {
    expect(bar('.bar')).toMatchObject({ 'flex-shrink': '0' });
  });

  it('a barra é uma caixa só, com o raio do cartão', () => {
    expect(bar('.bar')).toMatchObject({
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
  });
});

describe('última métrica sozinha na linha', () => {
  const css = stripCssComments(readSource(FILES.bar));
  // Cada coluna tem 160 px no mínimo, e a grade passa 1 px da barra.
  const MIN = 160;

  it.each([2, 3, 4, 5, 6])('com %i colunas, ocupa a linha toda', columns => {
    const query = `@container (${MIN * columns - 1}px <= width < ${MIN * (columns + 1) - 1}px)`;
    const start = css.indexOf(query);
    expect(start).toBeGreaterThan(-1);
    const [rule] = parseCssRules(css.slice(start + query.length + 2));
    expect(rule).toEqual({
      selector: `.fluid > :last-child:nth-child(${columns}n + 1)`,
      declarations: { 'grid-column': '1 / -1' },
    });
  });

  it('vale também para a barra de 2 colunas fixas, até a largura em que todas cabem', () => {
    expect(css).toContain('@media (width < 80rem) {\n  .pairs');
    expect(bar('.pairs > :last-child:nth-child(odd)')).toEqual({ 'grid-column': '1 / -1' });
  });

  it('mede a própria barra, e não a janela', () => {
    expect(bar('.bar')).toMatchObject({ 'container-type': 'inline-size' });
  });
});

describe('variação', () => {
  it('a mesma forma do selo: 20 px, cápsula e 12 px SemiBold', () => {
    expect(change('.change')).toMatchObject({
      'min-height': 'calc(var(--spacing) * 5)',
      'padding-inline': 'calc(var(--spacing) * 1.5) calc(var(--spacing) * 2)',
      'border-radius': 'calc(var(--spacing) * 2.5)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
    });
  });

  it.each([
    ['positive', 'var(--zen-status-success)', 'var(--zen-status-success-bg)'],
    ['negative', 'var(--zen-status-error)', 'var(--zen-status-error-bg)'],
    ['neutral', 'var(--zen-fg-muted)', 'var(--zen-interactive-bg)'],
  ])('tom %s', (tone, color, background) => {
    expect(change(`.${tone}`)).toMatchObject({ color, 'background-color': background });
  });
});
