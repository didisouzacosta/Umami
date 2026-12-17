// Página API das Conexões (UMI-36), conferida contra os quadros L12.3.
import { expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/app/(main)/settings/connections/api/ApiPage.module.css';
const S = (n: number) => `calc(var(--spacing) * ${n})`;

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

it('768 de conteúdo, alinhado à esquerda', () => {
  expect(rule('.page')).toEqual({ 'max-width': 'var(--ds-layout-form)' });
});

it('título dos cartões em heading-m', () => {
  expect(rule('.page [data-slot="panel"] h2')).toMatchObject({
    'font-size': 'var(--ds-text-heading-m)',
    'line-height': 'var(--ds-text-heading-m--line-height)',
  });
});

it('rotas bloqueadas: tags de 24 com borda, quebrando linha com 8 entre elas', () => {
  expect(rule('.tags')).toMatchObject({ display: 'flex', 'flex-wrap': 'wrap', gap: S(2) });
  expect(rule('.tag')).toMatchObject({
    height: S(6),
    border: '1px solid var(--zen-border)',
    'font-size': 'var(--ds-text-caption)',
  });
});

it('rotas mais usadas: método numa coluna de 48, 12 até o caminho, caminho em mono', () => {
  expect(rule('.route')).toMatchObject({
    display: 'grid',
    'grid-template-columns': `${S(12)} minmax(0, 1fr)`,
    gap: S(3),
    'padding-inline': S(4),
  });
  expect(rule('.route + .route')).toEqual({ 'border-top': '1px solid var(--zen-border)' });
  expect(rule('.path')).toMatchObject({ 'font-family': 'var(--zen-font-family-mono)' });
});
