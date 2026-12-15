// Legenda da variação, "atualizando" e indicador online (E0.6.4), conferidos contra a L4.3.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CARD = 'src/components/metrics/MetricCard.module.css';
const BAR = 'src/components/metrics/MetricsBar.module.css';
const REFRESH = 'src/components/common/RefreshCard.module.css';
const ONLINE = 'src/components/metrics/ActiveUsers.module.css';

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

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of [CARD, BAR, REFRESH, ONLINE]) {
    const css = stripCssComments(readSource(path));
    expect(css, path).not.toBe('');
    expect(css, path).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('legenda da variação', () => {
  it('caption em fg-muted, a 8 px do selo, e quebra linha quando não cabe', () => {
    const card = load(CARD);
    expect(card('.change')).toMatchObject({
      display: 'flex',
      'flex-wrap': 'wrap',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 1) calc(var(--spacing) * 2)',
    });
    expect(card('.legend')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });

  it('some quando a barra fica com 2 colunas ou menos, como no celular', () => {
    const css = stripCssComments(readSource(CARD)).replace(/\s+/g, ' ');
    expect(css).toContain('@container (width < 479px) { .legend { display: none; } }');
  });
});

describe('atualizando', () => {
  it('fica no topo do cartão, dentro dos cantos, sem atrapalhar o clique', () => {
    expect(load(REFRESH)('.refresh')).toMatchObject({
      position: 'absolute',
      inset: '0',
      overflow: 'hidden',
      'border-radius': 'calc(var(--ds-radius-card) - 1px)',
      'pointer-events': 'none',
    });
    expect(load(BAR)('.bar').position).toBe('relative');
  });

  it('a lista posiciona a barra nela, ou no cartão em volta', () => {
    const grid = load('src/components/common/DataGrid.module.css');
    expect(grid('.content').position).toBe('relative');
    expect(grid(':global([data-slot="panel"]) .content').position).toBe('static');
  });
});

describe('indicador online', () => {
  const online = load(ONLINE);

  it('cápsula de 24 px com borda, em body-s', () => {
    expect(online('.online')).toMatchObject({
      'min-height': 'calc(var(--spacing) * 6)',
      border: '1px solid var(--zen-border)',
      'border-radius': '999px',
      'background-color': 'var(--zen-surface)',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });

  it('o link tem hover em subtle e anel de foco', () => {
    expect(online('.link:hover')['background-color']).toBe('var(--zen-interactive-bg)');
    expect(online('.link:focus-visible')['box-shadow']).toContain('var(--zen-focus-ring)');
  });

  it('ponto success de 8 px com um anel de 12', () => {
    expect(online('.dot')).toMatchObject({
      width: 'calc(var(--spacing) * 2)',
      height: 'calc(var(--spacing) * 2)',
      'background-color': 'var(--zen-status-success)',
    });
    expect(online('.dot::before').inset).toBe('calc(var(--spacing) * -0.5)');
  });

  it('o anel pulsa em 2 s só para quem não pediu menos movimento', () => {
    const css = stripCssComments(readSource(ONLINE));
    const [base, allowed] = css.split('@media (prefers-reduced-motion: no-preference)');
    expect(base).not.toContain('animation:');
    expect(allowed).toContain('animation: pulse 2s');
  });
});

describe('textos', () => {
  const dir = join(process.cwd(), 'public/intl/messages');
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8')).label;

  it('a legenda e o rótulo da barra existem nos 54 idiomas', () => {
    expect(labels.vsPreviousPeriod).toBe('label.vs-previous-period');
    expect(labels.vsPreviousYear).toBe('label.vs-previous-year');
    expect(labels.updating).toBe('label.updating');

    const files = readdirSync(dir).filter(file => file.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const file of files) {
      for (const key of ['vs-previous-period', 'vs-previous-year', 'updating']) {
        expect(read(file)[key], `${file} ${key}`).toBeTruthy();
      }
    }
    expect(read('pt-BR.json')).toMatchObject({
      'vs-previous-period': 'vs. período anterior',
      'vs-previous-year': 'vs. ano anterior',
      updating: 'Atualizando',
    });
  });
});
