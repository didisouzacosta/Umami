// Valor copiável (UMI-56), conferido contra o quadro "L12 · Componentes de conexões"
// (design/l12-conexoes/l12-componentes-*.png).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const css = stripCssComments(readSource('src/components/ds/CopyableValue.module.css'));
// Até a primeira `@media`, o largo; depois dela, o do celular.
const [wideCss, phoneCss = ''] = css.split(/@media[^{]*\{/);
const read = (source: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(source)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );
const wide = read(wideCss);
const phone = read(phoneCss);

it('só usa tokens: nenhuma cor nem medida solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css.replace(/@media[^{]*\{/g, '').replace(/\b1px\b/g, '')).not.toMatch(
    /\b\d*\.?\d+(?:px|rem|em)\b/,
  );
});

describe('caixa', () => {
  it('36 de altura, borda de 1 px e o raio dos campos, contínuo', () => {
    expect(wide('.box')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'min-width': '0',
      'min-height': 'calc(var(--spacing) * 9)',
      'padding-inline-start': 'calc(var(--spacing) * 3)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
  });
});

describe('valor', () => {
  it('mono 12/16 em fg', () => {
    expect(wide('.value')).toMatchObject({
      flex: '1',
      'min-width': '0',
      color: 'var(--zen-fg)',
      'font-family': 'var(--zen-font-family-mono)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });

  it('no desktop, numa linha, cortado com reticências', () => {
    expect(wide('.value')).toMatchObject({
      overflow: 'hidden',
      'white-space': 'nowrap',
      'text-overflow': 'ellipsis',
    });
  });

  it('abaixo de 768 px, quebra e aparece inteiro, sem reticências', () => {
    expect(css).toMatch(/@media \(width < 768px\) \{/);
    expect(phone('.value')).toMatchObject({
      'white-space': 'normal',
      'overflow-wrap': 'anywhere',
      'text-overflow': 'clip',
    });
  });

  it('abaixo de 768 px, as linhas quebradas têm 20 de altura (L12.1 · MCP · 375)', () => {
    expect(phone('.value')).toMatchObject({
      'line-height': 'var(--ds-text-body--line-height)',
    });
  });
});

it('o rótulo em cima, como o dos campos', () => {
  expect(wide('.label')).toMatchObject({
    color: 'var(--zen-fg)',
    'font-size': 'var(--ds-text-body)',
    'font-weight': 'var(--ds-text-heading-s--font-weight)',
    'line-height': 'var(--ds-text-body--line-height)',
  });
});
