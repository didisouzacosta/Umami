// Cabeçalho do painel do site (E4.1.1), conferido contra a L8 (`l8-3-tempo-real-dados`): ícone de 40
// à esquerda, "N online" em cima do nome, o domínio embaixo e o lápis à direita.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const FILE = 'src/app/(main)/websites/[websiteId]/WebsiteHeader.module.css';
const rules = parseCssRules(readSource(FILE));
const css = (selector: string) =>
  Object.assign(
    {},
    ...rules
      .filter(rule => rule.selector.split(', ').includes(selector))
      .map(rule => rule.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const source = stripCssComments(readSource(FILE));
  expect(source).not.toBe('');
  expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('grade', () => {
  it('ícone, textos e lápis na mesma linha, 12 entre o ícone e os textos, 16 até o lápis', () => {
    expect(css('.header')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'auto minmax(0, 1fr) auto',
      'align-items': 'center',
      'column-gap': S(3),
      'min-width': '0',
    });
    expect(css('.actions')).toMatchObject({ 'margin-inline-start': S(1) });
  });

  it('os textos empilhados: online, nome e domínio, 4 entre o online e o nome', () => {
    expect(css('.identity')).toMatchObject({ display: 'grid', 'min-width': '0' });
    expect(css('.online')).toMatchObject({
      'justify-self': 'start',
      'margin-bottom': S(1),
    });
  });
});

describe('textos', () => {
  it('nome em heading-xl, fg, quebrando em vez de cortar', () => {
    expect(css('.name')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-xl)',
      'line-height': 'var(--ds-text-heading-xl--line-height)',
      'font-weight': 'var(--ds-text-heading-xl--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-xl--letter-spacing)',
      'overflow-wrap': 'anywhere',
    });
  });

  it('o nome é link para a visão geral: herda a cor, hover em accent e anel no foco', () => {
    expect(css('.link')).toMatchObject({ color: 'inherit', 'text-decoration': 'none' });
    expect(css('.link:hover')).toMatchObject({ color: 'var(--ds-accent-text)' });
    expect(css('.link:focus-visible')).toMatchObject({ outline: 'none' });
    expect(css('.link:focus-visible')['box-shadow']).toContain('var(--zen-focus-ring)');
  });

  it('domínio em body, fg-muted, numa linha só com reticências', () => {
    expect(css('.domain')).toMatchObject({
      margin: '0',
      overflow: 'hidden',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
  });
});
