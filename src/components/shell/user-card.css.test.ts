// Cartão do usuário no rodapé da sidebar (E1.2.2, UMR-178), conferido contra a L5.2.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CARD = 'src/components/shell/UserCard.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CARD))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CARD));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('cartão do usuário', () => {
  it('na largura toda, recuo 8, 12 entre o avatar e o texto, raio de cartão', () => {
    expect(rule('.card')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: S(3),
      'box-sizing': 'border-box',
      width: '100%',
      // O Button do zen força 36 de altura; o cartão cresce com o conteúdo (54).
      height: 'auto',
      padding: S(2),
      'border-radius': 'var(--ds-radius-card)',
      'corner-shape': 'var(--ds-corner-shape)',
      color: 'var(--zen-fg)',
    });
  });

  it('hover e aberto com o fundo subtle', () => {
    const selectors = parseCssRules(readSource(CARD))
      .filter(item => item.declarations.background === 'var(--zen-interactive-bg)')
      .map(item => item.selector)
      .join(',');
    expect(selectors).toContain('.card:hover');
    expect(selectors).toContain('.card[aria-expanded="true"]');
  });

  it('foco visível com o anel do design system', () => {
    expect(rule('.card:focus-visible')).toMatchObject({
      outline: '2px solid var(--zen-focus-ring)',
      'outline-offset': '-2px',
    });
  });

  it('nome em heading-s e função em caption fg-muted, 2 entre eles, os dois com reticências', () => {
    expect(rule('.name')).toMatchObject({
      'font-size': 'var(--ds-text-heading-s)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
    expect(rule('.role')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
    expect(rule('.text')).toMatchObject({ flex: '1', gap: S(0.5), 'min-width': '0' });
  });

  it('o ⇅ fica na ponta, em fg-muted', () => {
    expect(rule('.chevron')).toMatchObject({ color: 'var(--zen-fg-muted)', 'flex-shrink': '0' });
  });

  it('recolhida: só o avatar, num quadrado de 40', () => {
    expect(rule('.card[data-collapsed]')).toMatchObject({
      width: S(10),
      padding: S(1),
      'justify-content': 'center',
    });
  });

  it('o menu aberto tem a largura do cartão', () => {
    expect(rule('.menu')).toMatchObject({ width: 'var(--anchor-width)' });
  });
});
