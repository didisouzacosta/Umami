// Tabela, cartões do celular, ordenação e paginação (E0.4.2), conferidos contra a L2.2.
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
  table: 'src/components/ds/DataTable.module.css',
  sort: 'src/components/common/SortableLabel.module.css',
  pager: 'src/components/common/Pager.module.css',
  grid: 'src/components/common/DataGrid.module.css',
  view: 'src/components/common/ViewToggle.module.css',
};
const table = load(FILES.table);
const sort = load(FILES.sort);
const pager = load(FILES.pager);
const grid = load(FILES.grid);
const view = load(FILES.view);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of Object.values(FILES)) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('tabela', () => {
  it('cabeçalho de 36 px com a divisória, 12 px SemiBold em fg-muted', () => {
    expect(table('.table th')).toMatchObject({
      height: 'calc(var(--spacing) * 9 - 1px)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
    });
  });

  it('linhas de 44 px sem divisória, raio 6 e hover em subtle', () => {
    expect(table('.table > tbody > tr')).toMatchObject({
      'min-height': 'calc(var(--spacing) * 11)',
      border: 'none',
      'border-radius': 'var(--radius-md)',
    });
    expect(table('.table > tbody > tr:hover')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
    });
  });

  it('o conteúdo não empurra a coluna: quebra a linha ou ganha reticências', () => {
    expect(table('td.fixed')).toMatchObject({
      contain: 'inline-size',
      'overflow-wrap': 'anywhere',
    });
    expect(table('.table td > :global(.truncate)')).toMatchObject({
      'min-width': '0',
      contain: 'inline-size',
    });
  });

  // E0.6.11: em 375, o nome comprido da propriedade de sessão era cortado sem reticências.
  it('o nome da coluna também pode ganhar reticências, com o nome inteiro no título', () => {
    expect(table('.table th > :global(.truncate)')).toMatchObject({
      flex: '1 1 0',
      'min-width': '0',
      contain: 'inline-size',
    });
    const chart = readSource(
      'src/app/(main)/websites/[websiteId]/session-data/SessionPropertyChart.tsx',
    ).replace(/\s+/g, ' ');
    expect(chart).toMatch(
      /label=\{ ?<Text truncate title=\{propertyName\}> ?\{propertyName\} ?<\/Text> ?\}/,
    );
  });

  it('12 px de recuo em todas as células, para o hover não encostar no texto', () => {
    expect(table('.table td')).toMatchObject({ 'padding-inline': 'calc(var(--spacing) * 3)' });
    expect(table('.table th')).toMatchObject({ 'padding-inline': 'calc(var(--spacing) * 3)' });
  });
});

describe('cartões', () => {
  it('uma coluna no celular e mais quando cabem', () => {
    expect(table('.cards')).toMatchObject({
      'grid-template-columns':
        'repeat(auto-fill, minmax(min(100%, calc(var(--spacing) * 75)), 1fr))',
    });
  });

  it('raio 10, recuo 16, surface com borda', () => {
    expect(table('.card')).toMatchObject({
      padding: 'calc(var(--spacing) * 4)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface)',
    });
  });

  it('rótulo 12 px em fg-muted sobre o valor 13 px; valor longo quebra linha', () => {
    expect(table('.field > dt')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
    });
    expect(table('.field')).toMatchObject({ 'min-width': '0', 'overflow-wrap': 'anywhere' });
    expect(table('.field > dd')).toMatchObject({ 'font-size': 'var(--ds-text-body-s)' });
  });
});

it('botão de ação só com ícone, 32 px, na tabela e no cartão', () => {
  for (const selector of ['.table td.action [data-variant]', '.actions [data-variant]']) {
    expect(table(selector)).toMatchObject({
      width: 'calc(var(--spacing) * 8)',
      height: 'calc(var(--spacing) * 8)',
      padding: '0',
    });
  }
});

describe('ordenação', () => {
  it('hover em fg; a coluna ordenada em fg e, no hover, accent-text', () => {
    expect(sort('.sort:hover')).toMatchObject({ color: 'var(--zen-fg)' });
    expect(sort('.active')).toMatchObject({ color: 'var(--zen-fg)' });
    expect(sort('.active:hover')).toMatchObject({ color: 'var(--ds-accent-text)' });
  });

  it('tem anel de foco', () => {
    expect(sort('.sort:focus-visible')['box-shadow']).toContain('var(--zen-focus-ring)');
  });
});

describe('paginação', () => {
  it('13 px em fg-muted e quebra a linha quando não cabe', () => {
    expect(pager('.pager')).toMatchObject({
      'flex-wrap': 'wrap',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });
});

describe('lista com busca e paginação', () => {
  it('a tabela e a paginação ficam numa caixa com borda, raio 10 e recuo 4', () => {
    expect(grid('.box')).toMatchObject({
      padding: 'var(--spacing)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface)',
    });
  });

  // E3.1.2 (UMR-191): nos quadros da L7.1 a lista começa 24 px abaixo da busca (tabela, cartões e
  // carregando); eram 16.
  it('24 px entre a barra da busca e a lista', () => {
    expect(readSource('src/components/common/DataGrid.tsx')).toMatch(
      /<Column gap="6" minHeight="300px">/,
    );
  });

  it('dentro de um cartão não há caixa dentro de caixa', () => {
    expect(grid(':global([data-slot="panel"]) .box')).toMatchObject({
      padding: '0',
      border: 'none',
    });
  });

  it('a troca de visão tem dois itens quadrados de 28 px, com hover no não escolhido', () => {
    expect(view('.item')).toMatchObject({ width: 'calc(var(--spacing) * 7)', padding: '0' });
    expect(view('.item:not([data-pressed]):hover')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg-hover)',
    });
  });

  it('a busca tem 280 px e, no celular, a largura toda', () => {
    expect(grid('.search')).toMatchObject({ width: '100%' });
    expect(readSource(FILES.grid)).toMatch(
      /@media \(min-width: 768px\)\s*{\s*\.search\s*{\s*max-width: calc\(var\(--spacing\) \* 70\)/,
    );
  });
});
