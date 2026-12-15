// Linha e cartão de link (E3.4.1), conferidos contra a L7.3: "Linha de compartilhamento" (Padrão e
// Hover) e "Cartão de compartilhamento" em `l7-2-componentes`, e a lista em `l7-3-compartilhar-*`.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/components/share/SharedSharesTable.module.css';
const MEDIA = '@media (min-width: 768px)';

const rulesOf = (css: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

const source = () => stripCssComments(readSource(CSS));

// Fora da media query: o cartão (abaixo de 768).
const rule = rulesOf(source().replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, ''));

// Dentro da media query: a linha (768 ou mais).
const wide = (() => {
  const css = source();
  const start = css.indexOf(MEDIA);
  if (start === -1) return rulesOf('');
  const body = css.slice(css.indexOf('{', start) + 1);
  return rulesOf(body.slice(0, body.search(/\}\s*\}/) + 1));
})();

it('só usa tokens: nenhuma cor solta', () => {
  const css = source();
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('abaixo de 768: cartões', () => {
  it('um cartão por link, 12 entre eles, sem cabeçalho', () => {
    expect(rule('.table')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: 'calc(var(--spacing) * 3)',
    });
    expect(rule('.header')).toMatchObject({ display: 'none' });
  });

  it('em cima o nome com editar e excluir; embaixo o link com abrir e copiar', () => {
    expect(rule('.row')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr) auto',
      'grid-template-areas': "'name actions' 'url links'",
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 3)',
    });
    expect(rule('.name')).toMatchObject({ 'grid-area': 'name' });
    expect(rule('.url')).toMatchObject({ 'grid-area': 'url' });
    expect(rule('.links')).toMatchObject({ 'grid-area': 'links' });
    expect(rule('.actions')).toMatchObject({ 'grid-area': 'actions' });
  });

  it('cartão com borda, raio de cartão e superfície; 12 de recuo e 16 à esquerda', () => {
    expect(rule('.row')).toMatchObject({
      padding: 'calc(var(--spacing) * 3) calc(var(--spacing) * 3) calc(var(--spacing) * 3) calc(var(--spacing) * 4)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-surface)',
    });
  });
});

describe('o texto da linha', () => {
  it('nome em seminegrito, 14, em fg, com reticências', () => {
    expect(rule('.name')).toMatchObject({
      'min-width': '0',
      overflow: 'hidden',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-body)',
      'font-weight': '600',
      'line-height': 'var(--ds-text-body--line-height)',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
  });

  it('link em fg-muted, 14, cortado com reticências (nada sai do cartão em 375)', () => {
    expect(rule('.url')).toMatchObject({
      'min-width': '0',
      overflow: 'hidden',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
  });

  it('as ações em botões de 24 com ícone de 16, 8 entre eles', () => {
    for (const selector of ['.links', '.actions', '.actions > *']) {
      expect(rule(selector)).toMatchObject({
        display: 'flex',
        'align-items': 'center',
        gap: 'calc(var(--spacing) * 2)',
      });
    }
    for (const selector of ['.links [data-variant]', '.actions [data-variant]']) {
      expect(rule(selector)).toMatchObject({
        width: 'calc(var(--spacing) * 6)',
        height: 'calc(var(--spacing) * 6)',
        padding: '0',
      });
    }
    for (const selector of ['.links svg', '.actions svg']) {
      expect(rule(selector)).toMatchObject({
        width: 'calc(var(--spacing) * 4)',
        height: 'calc(var(--spacing) * 4)',
      });
    }
  });
});

describe('a partir de 768: linhas', () => {
  it('uma grade só: o nome tem a coluna fixa, e o link começa a 204 da borda da linha', () => {
    expect(wide('.table')).toMatchObject({
      'grid-template-columns': 'calc(var(--spacing) * 49) minmax(0, 1fr) auto auto',
      gap: '0 calc(var(--spacing) * 2)',
    });
    for (const selector of ['.header', '.row']) {
      expect(wide(selector)).toMatchObject({
        display: 'grid',
        'grid-column': '1 / -1',
        'grid-template-columns': 'subgrid',
      });
    }
  });

  it('cabeçalho em caption seminegrito fg-muted, com a divisória embaixo', () => {
    expect(wide('.header')).toMatchObject({
      padding: '0 var(--spacing) calc(var(--spacing) * 2) calc(var(--spacing) * 3)',
      'border-bottom': '1px solid var(--zen-border)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });

  it('linha de 48 sem borda; o fundo subtle aparece no hover', () => {
    expect(wide('.row')).toMatchObject({
      'grid-template-areas': 'none',
      // O subgrid usaria o espaço de 12 do cartão: o de 8 da grade vale aqui também.
      gap: '0 calc(var(--spacing) * 2)',
      padding: 'calc(var(--spacing) * 3) var(--spacing) calc(var(--spacing) * 3) calc(var(--spacing) * 3)',
      border: 'none',
      'border-radius': 'var(--radius-md)',
      'background-color': 'transparent',
    });
    expect(wide('.row:hover')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
    });
  });

  it('nome, link, abrir e copiar, editar e excluir, nessa ordem', () => {
    expect(wide('.name')).toMatchObject({ 'grid-area': 'auto', 'grid-column': '1' });
    expect(wide('.url')).toMatchObject({ 'grid-area': 'auto', 'grid-column': '2' });
    expect(wide('.links')).toMatchObject({ 'grid-area': 'auto', 'grid-column': '3' });
    expect(wide('.actions')).toMatchObject({ 'grid-area': 'auto', 'grid-column': '4' });
  });
});

describe('vazio', () => {
  it('área subtle de 88, com a mensagem em body-s fg-muted no centro', () => {
    expect(rule('.empty')).toMatchObject({
      display: 'grid',
      'place-content': 'center',
      'min-height': 'calc(var(--spacing) * 22)',
      padding: 'calc(var(--spacing) * 4)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-interactive-bg)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
      'text-align': 'center',
    });
  });
});
