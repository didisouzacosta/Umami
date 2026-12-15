// Cartões "Dados do site" e "Código de rastreamento" (E3.2.2), conferidos contra a L7.2.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/app/(main)/websites/[websiteId]/settings/WebsiteSettingsCards.module.css';

const rulesOf = (css: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

// Só as regras de fora de `@container`; as de dentro vêm por `container`.
const rule = rulesOf(
  stripCssComments(readSource(CSS)).replace(/@container[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, ''),
);

const container = (query: string) => {
  const css = stripCssComments(readSource(CSS));
  const start = css.indexOf(`@container ${query}`);
  if (start === -1) return rulesOf('');
  const body = css.slice(css.indexOf('{', start) + 1);
  const end = body.search(/\}\s*\}/);
  return rulesOf(body.slice(0, end + 1));
};

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('Dados do site', () => {
  it('mede a largura do cartão, não a da tela', () => {
    expect(rule('.form')).toMatchObject({ 'container-type': 'inline-size' });
  });

  it('uma coluna no celular, com 16 entre os campos', () => {
    expect(rule('.fields')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: 'calc(var(--spacing) * 4)',
    });
  });

  it('Nome e Domínio lado a lado, com 16 entre eles, quando o cartão é largo; o ID ocupa a linha', () => {
    const wide = container('(min-width: 480px)');
    expect(wide('.fields')).toMatchObject({
      'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
    });
    expect(wide('.full')).toMatchObject({ 'grid-column': '1 / -1' });
  });

  it('o ID em mono 12, como o código, com reticências em vez de cortar (375)', () => {
    expect(rule('.siteId')).toMatchObject({
      'min-width': '0',
      'font-family': 'var(--zen-font-family-mono)',
      'font-size': 'var(--ds-text-caption)',
      'text-overflow': 'ellipsis',
    });
  });

  it('"Salvar" à direita, 16 abaixo do ID: aos 12 do `Form` do zen somam-se 4', () => {
    expect(rule('.actions')).toMatchObject({
      display: 'flex',
      'justify-content': 'flex-end',
      'padding-top': 'var(--spacing)',
    });
  });
});

describe('Código de rastreamento', () => {
  it('o copiar alinhado ao do ID: 8 mais perto da borda que o recuo do cabeçalho', () => {
    expect(rule('.codeAction')).toMatchObject({
      display: 'flex',
      'margin-inline-end': 'calc(var(--spacing) * -2)',
    });
  });
});
