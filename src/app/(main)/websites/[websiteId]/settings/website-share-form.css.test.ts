// Cabeçalho do cartão "Compartilhar" (E3.4.1), conferido contra a L7.2: em 375 a descrição desce para
// a largura toda, abaixo do título e de "Adicionar"; a partir de 768 ela fica ao lado do botão.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/app/(main)/websites/[websiteId]/settings/WebsiteShareForm.module.css';
const MEDIA = '@media (min-width: 768px)';

const rulesOf = (css: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

const source = () => stripCssComments(readSource(CSS));
const rule = rulesOf(source().replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, ''));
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

describe('abaixo de 768', () => {
  it('título e "Adicionar" na mesma linha, centrados; a descrição embaixo, na largura toda', () => {
    expect(rule('.header')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr) auto',
      'grid-template-areas': "'title tools' 'description description'",
      'align-items': 'center',
      gap: 'var(--spacing) calc(var(--spacing) * 4)',
    });
    expect(rule('.title')).toMatchObject({ 'grid-area': 'title' });
    expect(rule('.description')).toMatchObject({ 'grid-area': 'description' });
    expect(rule('.tools')).toMatchObject({ 'grid-area': 'tools' });
  });

  it('título como o do Panel (heading-s) e descrição em body-s fg-muted', () => {
    expect(rule('.title')).toMatchObject({
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': '600',
      'letter-spacing': 'var(--ds-text-heading-s--letter-spacing)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
    });
    expect(rule('.description')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });
});

describe('a partir de 768', () => {
  it('a descrição fica embaixo do título, ao lado do botão; tudo alinhado no topo', () => {
    expect(wide('.header')).toMatchObject({
      'grid-template-areas': "'title tools' 'description tools'",
      'align-items': 'start',
    });
  });
});
