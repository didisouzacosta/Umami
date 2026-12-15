// Barra superior, breadcrumb e skip link (E1.1.4), conferidos contra a L5.2 e a L5.3.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const BAR = 'src/components/shell/TopBar.module.css';
const THEME = 'src/app/theme.css';

const rule = (path: string, selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(path))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(BAR));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

it('token: barra de 56', () => {
  expect(rule(THEME, ':root')['--ds-layout-topbar']).toBe('3.5rem');
});

describe('barra', () => {
  it('56 de altura, presa no topo, fundo canvas opaco e borda embaixo', () => {
    expect(rule(BAR, '.bar')).toMatchObject({
      position: 'sticky',
      top: '0',
      display: 'flex',
      'align-items': 'center',
      gap: S(1),
      'box-sizing': 'border-box',
      height: 'var(--ds-layout-topbar)',
      'padding-inline': S(6),
      background: 'var(--ds-canvas)',
      'border-bottom': '1px solid var(--zen-border)',
    });
  });

  it('separador "/" em body e fg-subtle', () => {
    expect(rule(BAR, '.separator')).toMatchObject({
      color: 'var(--ds-fg-subtle)',
      'font-size': 'var(--ds-text-body)',
    });
  });
});

describe('segmento do breadcrumb', () => {
  it('padrão: 32 de altura, recuo 8, 8 entre ícone e rótulo, raio 6, body em fg-muted', () => {
    expect(rule(BAR, '.bar .segment')).toMatchObject({
      display: 'inline-flex',
      'align-items': 'center',
      gap: S(2),
      height: S(8),
      'min-height': S(8),
      'padding-inline': S(2),
      'padding-block': '0',
      border: '0',
      'border-radius': 'var(--radius-md)',
      background: 'none',
      'box-shadow': 'none',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'font-weight': '400',
    });
  });

  it('hover: fundo subtle e texto fg', () => {
    expect(rule(BAR, '.bar .segment:hover')).toMatchObject({
      background: 'var(--zen-interactive-bg)',
      color: 'var(--zen-fg)',
    });
  });

  it('atual: heading-s em fg, sem fundo', () => {
    expect(rule(BAR, '.current')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'padding-inline': S(2),
    });
  });

  it('nome comprido termina em reticências em 240', () => {
    expect(rule(BAR, '.label')).toMatchObject({
      'max-width': S(60),
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
  });

  it('chevron em fg-subtle', () => {
    expect(rule(BAR, '.bar .segment .chevron')).toMatchObject({ color: 'var(--ds-fg-subtle)' });
  });
});

describe('skip link', () => {
  it('escondido até receber foco', () => {
    expect(rule(BAR, '.skip')).toMatchObject({
      position: 'absolute',
      transform: 'translateY(-200%)',
    });
    expect(rule(BAR, '.skip:focus')).toMatchObject({ transform: 'none' });
  });
});
