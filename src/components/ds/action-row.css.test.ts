// Linha de ação (E3.5.1, UMR-196), conferida contra o cartão "Zona de perigo" da L7.2
// (`l7-2-configuracoes-desligado-*`): título e descrição à esquerda, o botão à direita, e divisória
// entre as linhas. Abaixo de 768 o botão desce e ocupa a largura toda.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const ACTION_ROW = 'src/components/ds/ActionRow.module.css';

const css = stripCssComments(readSource(ACTION_ROW));
// As regras fora das media queries (o parser não separa as de dentro).
const base = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
const rules = parseCssRules(base);
const rule = (selector: string) =>
  Object.assign({}, ...rules.filter(r => r.selector === selector).map(r => r.declarations));

const desktop = (() => {
  const match = css.match(/@media \(min-width: 768px\) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/);
  const inner = parseCssRules(match?.[1] ?? '');
  return (selector: string) =>
    Object.assign({}, ...inner.filter(r => r.selector === selector).map(r => r.declarations));
})();

it('só usa tokens: nenhuma cor nem tamanho de texto solto', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css).not.toMatch(/font-size:\s*\d/);
  expect(css).not.toMatch(/line-height:\s*\d/);
});

describe('celular (abaixo de 768)', () => {
  it('coluna: texto em cima e o botão embaixo, a 12 do texto', () => {
    expect(rule('.row')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'stretch',
      gap: 'calc(var(--spacing) * 3)',
    });
  });

  it('o botão ocupa a largura toda', () => {
    expect(rule('.action > *')).toMatchObject({ width: '100%' });
  });
});

describe('a partir de 768', () => {
  it('linha: texto à esquerda e botão à direita, centralizados, a 16 um do outro', () => {
    expect(desktop('.row')).toMatchObject({
      'flex-direction': 'row',
      'align-items': 'center',
      'justify-content': 'space-between',
      gap: 'calc(var(--spacing) * 4)',
    });
  });

  it('o botão volta ao tamanho dele e não encolhe', () => {
    expect(desktop('.action')).toMatchObject({ 'flex-shrink': '0' });
    expect(desktop('.action > *')).toMatchObject({ width: 'auto' });
  });
});

describe('linhas', () => {
  it('16 acima e abaixo de cada linha, sem sobra no começo e no fim do grupo', () => {
    expect(rule('.row')).toMatchObject({ 'padding-block': 'calc(var(--spacing) * 4)' });
    expect(rule('.row:first-child')).toMatchObject({ 'padding-block-start': '0' });
    expect(rule('.row:last-child')).toMatchObject({ 'padding-block-end': '0' });
  });

  it('divisória de 1 px em border entre as linhas', () => {
    expect(rule('.row + .row')).toMatchObject({
      'border-block-start': '1px solid var(--zen-border)',
    });
  });
});

describe('texto', () => {
  it('título heading-s em fg, 2 acima da descrição', () => {
    expect(rule('.text')).toMatchObject({
      display: 'grid',
      gap: 'calc(var(--spacing) * 0.5)',
      'min-width': '0',
      'overflow-wrap': 'anywhere',
    });
    expect(rule('.title')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
    });
  });

  it('descrição body-s em fg-muted', () => {
    expect(rule('.description')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });
});
