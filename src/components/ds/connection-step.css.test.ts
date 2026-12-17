// Passo de conexão (UMI-56), conferido contra o quadro "L12 · Componentes de conexões"
// (design/l12-conexoes/l12-componentes-*.png).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const css = stripCssComments(readSource('src/components/ds/ConnectionStep.module.css'));
const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );

it('só usa tokens: nenhuma cor nem medida solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css.replace(/\b1px\b/g, '')).not.toMatch(/\b\d*\.?\d+(?:px|rem|em)\b/);
});

it('o número à esquerda, com 12 até o texto', () => {
  expect(rule('.step')).toMatchObject({
    display: 'grid',
    'grid-template-columns': 'auto minmax(0, 1fr)',
    'column-gap': 'calc(var(--spacing) * 3)',
  });
});

it('o número num círculo de 24 em accent-subtle', () => {
  expect(rule('.number')).toMatchObject({
    width: 'calc(var(--spacing) * 6)',
    'aspect-ratio': '1',
    'border-radius': '50%',
    'background-color': 'var(--ds-accent-subtle)',
    color: 'var(--ds-accent-text)',
  });
});

describe('texto', () => {
  it('título 14/20 seminegrito em fg, centrado no círculo de 24', () => {
    expect(rule('.title')).toMatchObject({
      margin: '0',
      'padding-block': 'calc(var(--spacing) * 0.5)',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
    });
  });

  it('descrição 13/18 em fg-muted', () => {
    expect(rule('.description')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });

  it('o conteúdo do passo alinha com o título', () => {
    expect(rule('.content')).toMatchObject({ 'grid-column': '2' });
  });
});
