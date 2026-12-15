// Página não encontrada (E1.4.3), conferida contra a L5.3: tela inteira, fora do shell.
import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const PAGE = 'src/app/not-found.tsx';
const CSS = 'src/app/not-found.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('função', () => {
  const source = readSource(PAGE);

  it('não depende de dados do usuário: só os textos', () => {
    expect(source).not.toBe('');
    expect(source).not.toMatch(/use(Login|Api|Query|Config|Team|Navigation)\w*/);
    expect(source).not.toMatch(/['"]@\/components\/shell/);
  });

  it('"Ir para o início" leva a /', () => {
    expect(source).toMatch(/<LinkButton\b[^>]*href="\/"/);
    expect(source).toMatch(/labels\.goHome/);
    expect(labels.goHome).toBe('label.go-home');
  });
});

describe('visual', () => {
  it('tela inteira no fundo da página, com o conteúdo no centro', () => {
    expect(rule('.page')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'center',
      'justify-content': 'center',
      gap: S(4),
      'min-height': '100dvh',
      padding: S(6),
      'background-color': 'var(--ds-canvas)',
      'text-align': 'center',
    });
  });

  it('a marca como na sidebar', () => {
    expect(rule('.brand')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: S(2),
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-m)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
    });
  });

  it('"404" em mono, legenda em fg-subtle, 4 acima do título', () => {
    expect(rule('.text')).toMatchObject({ display: 'grid', gap: 'var(--spacing)' });
    expect(rule('.code')).toMatchObject({
      color: 'var(--ds-fg-subtle)',
      'font-family': 'var(--font-mono)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
    expect(rule('.code')).not.toHaveProperty('font-weight');
  });

  it('título em heading L', () => {
    expect(rule('.title')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-l)',
      'font-weight': 'var(--ds-text-heading-l--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-l--letter-spacing)',
      'line-height': 'var(--ds-text-heading-l--line-height)',
    });
  });
});
