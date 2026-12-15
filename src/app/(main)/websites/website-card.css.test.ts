// Cartão de site, a grade dos cartões e o cartão carregando (E3.1.2, UMR-191), conferidos contra a L7.1.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const FILES = {
  card: 'src/app/(main)/websites/WebsiteCard.module.css',
  grid: 'src/components/ds/CardGrid.module.css',
  skeleton: 'src/components/ds/Skeleton.module.css',
  icon: 'src/components/ds/SiteIcon.module.css',
};

const rulesOf = (css: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(rule => rule.selector.split(', ').includes(selector))
      .map(rule => rule.declarations),
  );

// Só as regras de fora de `@container`; as de dentro vêm por `container`.
const topLevel = (path: string) =>
  rulesOf(
    stripCssComments(readSource(path)).replace(/@container[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, ''),
  );

const container = (path: string, query: string) => {
  const css = stripCssComments(readSource(path));
  const start = css.indexOf(`@container ${query}`);
  if (start === -1) return rulesOf('');
  const body = css.slice(css.indexOf('{', start) + 1);
  const end = body.search(/\}\s*\}/);
  return rulesOf(`${body.slice(0, end + 1)}`);
};

const card = topLevel(FILES.card);
const grid = topLevel(FILES.grid);
const skeleton = topLevel(FILES.skeleton);
const icon = topLevel(FILES.icon);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of Object.values(FILES)) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('cartão de site', () => {
  it('superfície com borda, raio do cartão e 16 px de recuo, contando a borda no topo e no pé', () => {
    expect(card('.card')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: 'calc(var(--spacing) * 3.5)',
      padding: 'calc(var(--spacing) * 4 - 1px) calc(var(--spacing) * 4)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-surface)',
    });
  });

  it('hover: a borda fica forte, com transição', () => {
    expect(card('.card:hover')).toMatchObject({ 'border-color': 'var(--zen-border-strong)' });
    expect(card('.card').transition).toMatch(/border-color/);
  });

  it('topo: ícone, nome e domínio com 12 px entre eles; o lápis de 32 px não encolhe', () => {
    expect(card('.header')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 3)',
    });
    expect(card('.identity')).toMatchObject({ 'min-width': '0', flex: '1 1 0' });
    expect(card('.edit')).toMatchObject({ 'flex-shrink': '0' });
    expect(card('.edit [data-variant]')).toMatchObject({
      width: 'calc(var(--spacing) * 8)',
      height: 'calc(var(--spacing) * 8)',
      padding: '0',
    });
  });

  it('nome em 14 px SemiBold e domínio em 13 px fg-muted, os dois com reticências', () => {
    expect(card('.name')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'font-weight': '600',
    });
    expect(card('.domain')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
    for (const selector of ['.name', '.domain']) {
      expect(card(selector)).toMatchObject({
        overflow: 'hidden',
        'text-overflow': 'ellipsis',
        'white-space': 'nowrap',
      });
    }
  });

  it('o link do nome só ganha sublinhado no hover', () => {
    expect(card('.name a')).toMatchObject({
      color: 'inherit',
      'text-decoration-color': 'transparent',
    });
    expect(card('.name a:hover')).toMatchObject({ 'text-decoration-line': 'underline' });
  });

  it('embaixo: visitantes em 14 px e criação em 13 px fg-muted, com o minigráfico à direita', () => {
    expect(card('.stats')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      gap: 'calc(var(--spacing) * 4)',
    });
    expect(card('.numbers')).toMatchObject({ 'min-width': '0' });
    expect(card('.visitors')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
    });
    expect(card('.created')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
    expect(card('.chart')).toMatchObject({ 'flex-shrink': '0' });
  });

  it('o ícone do cartão tem 32 px e raio 8', () => {
    expect(icon('.large')).toMatchObject({
      width: 'calc(var(--spacing) * 8)',
      height: 'calc(var(--spacing) * 8)',
      'border-radius': 'var(--radius-lg)',
    });
  });
});

describe('grade dos cartões', () => {
  it('uma coluna com 12 px no celular, medida pela largura da lista', () => {
    expect(grid('.root')).toMatchObject({ 'container-type': 'inline-size' });
    expect(grid('.grid')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: 'calc(var(--spacing) * 3)',
    });
  });

  it('duas colunas com 16 px quando cabem dois cartões de 300 px; o último que sobra ocupa a linha', () => {
    const two = container(FILES.grid, '(min-width: 616px)');
    expect(two('.grid')).toMatchObject({
      'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
      gap: 'calc(var(--spacing) * 4)',
    });
    expect(two('.grid > :last-child:nth-child(odd)')).toMatchObject({ 'grid-column': '1 / -1' });
  });

  it('três colunas quando cabem três; de novo, nenhum cartão sozinho com vazio ao lado', () => {
    const three = container(FILES.grid, '(min-width: 932px)');
    expect(three('.grid')).toMatchObject({ 'grid-template-columns': 'repeat(3, minmax(0, 1fr))' });
    expect(three('.grid > :last-child:nth-child(odd)')).toMatchObject({ 'grid-column': 'auto' });
    expect(three('.grid > :last-child:nth-child(3n + 1)')).toMatchObject({
      'grid-column': '1 / -1',
    });
  });
});

describe('cartão carregando', () => {
  it('o mesmo cartão: borda, raio, recuo e espaço entre o topo e o pé', () => {
    expect(skeleton('.siteCard')).toMatchObject({
      display: 'grid',
      gap: 'calc(var(--spacing) * 3.5)',
      padding: 'calc(var(--spacing) * 4 - 1px) calc(var(--spacing) * 4)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface)',
    });
  });

  it('as linhas têm a altura do texto que vão receber (20 e 18 px)', () => {
    expect(skeleton('.siteRow')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      'min-height': 'calc(var(--spacing) * 9.5)',
    });
  });

  it('ícone de 32 px, barras de 12 e 8 px e o minigráfico em pílula de 88 × 24', () => {
    expect(skeleton('.siteIcon')).toMatchObject({
      width: 'calc(var(--spacing) * 8)',
      height: 'calc(var(--spacing) * 8)',
      'border-radius': 'var(--radius-lg)',
    });
    expect(skeleton('.thin')).toMatchObject({ height: 'calc(var(--spacing) * 2)' });
    expect(skeleton('.pill')).toMatchObject({
      width: 'calc(var(--spacing) * 22)',
      height: 'calc(var(--spacing) * 6)',
      'border-radius': '999px',
    });
  });
});

// O lápis só tem ícone: o nome acessível vem do i18n, no cartão e na tabela.
describe('lápis de editar com nome acessível', () => {
  it.each(['src/app/(main)/websites/WebsiteCard.tsx', 'src/app/(main)/websites/WebsitesTable.tsx'])(
    '%s',
    path => {
      expect(readSource(path)).toMatch(
        /aria-label=\{t\(labels\.edit\)\}\s*data-test="link-button-edit"/,
      );
    },
  );
});
