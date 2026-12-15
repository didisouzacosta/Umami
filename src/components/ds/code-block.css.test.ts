// Bloco de código (E3.1.3), conferido contra a L7.1, "Código de rastreamento".
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/components/ds/CodeBlock.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('moldura', () => {
  it('subtle com borda de 1 px e raio de cartão, contínuo', () => {
    expect(rule('.block')).toMatchObject({
      'min-width': '0',
      overflow: 'hidden',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-interactive-bg)',
    });
  });
});

describe('cabeçalho', () => {
  it('32 de altura: 8 e 16 de recuo, divisória embaixo', () => {
    expect(rule('.header')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 2)',
      'min-height': 'calc(var(--spacing) * 8)',
      'padding-block': 'calc(var(--spacing) * 2)',
      'padding-inline': 'calc(var(--spacing) * 4)',
      'border-bottom': '1px solid var(--zen-border)',
    });
  });

  it('a linguagem em caption fg-subtle', () => {
    expect(rule('.caption')).toMatchObject({
      flex: '1',
      color: 'var(--ds-fg-subtle)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });
});

describe('corpo', () => {
  it('mono 12/16 em fg, com 16 de recuo nos lados', () => {
    expect(rule('.code')).toMatchObject({
      margin: '0',
      'padding-inline': 'calc(var(--spacing) * 4)',
      color: 'var(--zen-fg)',
      'font-family': 'var(--zen-font-family-mono)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });

  it('quebra a linha em vez de rolar ou cortar (375)', () => {
    expect(rule('.code')).toMatchObject({
      'white-space': 'pre-wrap',
      'overflow-wrap': 'anywhere',
    });
    expect(rule('.code')['overflow-x']).toBeUndefined();
  });
});

describe('texto do modal "Código de rastreamento"', () => {
  const MODAL_CSS = 'src/app/(main)/websites/WebsiteAddButton.module.css';
  const modal = (selector: string) =>
    Object.assign(
      {},
      ...parseCssRules(readSource(MODAL_CSS))
        .filter(item => item.selector === selector)
        .map(item => item.declarations),
    );

  it('body 14/20 em fg-muted, só com tokens', () => {
    const css = stripCssComments(readSource(MODAL_CSS));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
    expect(modal('.description')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
    });
  });
});
