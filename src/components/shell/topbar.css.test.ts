// Barra superior, breadcrumb e skip link (E1.1.4), conferidos contra a L5.2 e a L5.3.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const BAR = 'src/components/shell/TopBar.module.css';
const THEME = 'src/app/theme.css';

// Só o nível de cima: tira os blocos `@media` (que o `media()` lê à parte).
const withoutMedia = (css: string) => {
  let out = '';
  let index = 0;
  while (index < css.length) {
    const start = css.indexOf('@media', index);
    if (start === -1) return out + css.slice(index);
    out += css.slice(index, start);
    let depth = 0;
    let cursor = css.indexOf('{', start);
    for (; cursor < css.length; cursor++) {
      if (css[cursor] === '{') depth++;
      if (css[cursor] === '}' && --depth === 0) break;
    }
    index = cursor + 1;
  }
  return out;
};

const rule = (path: string, selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(withoutMedia(stripCssComments(readSource(path))))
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
      'padding-inline': `${S(2)} ${S(4)}`,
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
    expect(rule(BAR, '.crumbs .segment')).toMatchObject({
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
    expect(rule(BAR, '.crumbs .segment:hover')).toMatchObject({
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
    expect(rule(BAR, '.crumbs .segment .chevron')).toMatchObject({ color: 'var(--ds-fg-subtle)' });
  });
});

const media = (query: string, selector: string) => {
  const css = stripCssComments(readSource(BAR));
  const block = (css.split(query)[1] ?? '').split('@media')[0];
  return Object.assign(
    {},
    ...parseCssRules(block)
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
};

describe('celular e tablet (E1.1.5)', () => {
  it('recuo 8/16 no celular, 16/24 em 768 e 24 a partir de 1024', () => {
    expect(media('@media (min-width: 768px)', '.bar')).toMatchObject({
      'padding-inline': `${S(4)} ${S(6)}`,
    });
    expect(media('@media (min-width: 1024px)', '.bar')).toMatchObject({ 'padding-inline': S(6) });
  });

  it('o ☰ some a partir de 1024', () => {
    expect(rule(BAR, '.bar .menuButton')).toMatchObject({ 'flex-shrink': '0' });
    expect(media('@media (min-width: 1024px)', '.bar .menuButton')).toMatchObject({
      display: 'none',
    });
  });

  it('no celular só o último nível, sem separador; a partir de 768, todos', () => {
    expect(rule(BAR, '.crumb')).toMatchObject({ display: 'none' });
    expect(rule(BAR, '.crumb:last-child')).toMatchObject({ display: 'contents' });
    expect(rule(BAR, '.crumb:last-child .separator')).toMatchObject({ display: 'none' });
    expect(media('@media (min-width: 768px)', '.crumb')).toMatchObject({ display: 'contents' });
    expect(media('@media (min-width: 768px)', '.crumb:last-child .separator')).toMatchObject({
      display: 'inline',
    });
  });

  it('na gaveta: time e entidade empilhados, 2 entre eles e uma divisória embaixo', () => {
    expect(rule(BAR, '.stacked')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'flex-start',
      gap: S(0.5),
    });
    expect(rule(BAR, '.stackedDivider')).toMatchObject({
      'align-self': 'stretch',
      height: '1px',
      background: 'var(--zen-border)',
    });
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
