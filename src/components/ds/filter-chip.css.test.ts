// Chips de filtro (E0.6.7), conferidos contra a L4.2 (design/l4-componentes-analytics/README.md).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CHIP = 'src/components/ds/FilterChip.module.css';
const css = stripCssComments(readSource(CHIP));
const rules = parseCssRules(css);
const rule = (selector: string) =>
  Object.assign({}, ...rules.filter(r => r.selector === selector).map(r => r.declarations));

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('chip', () => {
  it('cápsula de 28 px em accent-subtle, com borda accent', () => {
    expect(rule('.chip')).toMatchObject({
      height: 'calc(var(--spacing) * 7)',
      'border-radius': 'calc(var(--spacing) * 3.5)',
      border: '1px solid var(--zen-primary)',
      'background-color': 'var(--ds-accent-subtle)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });

  it('o valor fica em accent-text SemiBold e trunca em 500 px', () => {
    expect(rule('.value')).toMatchObject({
      color: 'var(--ds-accent-text)',
      'font-weight': '600',
      'max-width': 'calc(var(--spacing) * 125)',
    });
  });

  it('não passa da barra: os textos encolhem com reticências e o × nunca some', () => {
    expect(rule('.chip')).toMatchObject({ 'max-width': '100%', 'min-width': '0' });
    expect(rule('.chips > li')).toMatchObject({ 'max-width': '100%', 'min-width': '0' });
    expect(rule('.chip > span')).toMatchObject({
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
    expect(rule('.value')['min-width']).toBe('0');
    expect(rule('.remove')['flex-shrink']).toBe('0');
  });
});

describe('remover', () => {
  it('botão redondo de 20 px, com hover em accent a 12% e anel de foco', () => {
    expect(rule('.remove')).toMatchObject({
      width: 'calc(var(--spacing) * 5)',
      height: 'calc(var(--spacing) * 5)',
      'border-radius': 'calc(var(--spacing) * 2.5)',
      color: 'var(--ds-accent-text)',
    });
    expect(rule('.remove:hover')['background-color']).toBe(
      'color-mix(in srgb, var(--zen-primary) 12%, transparent)',
    );
    expect(rule('.remove:focus-visible')['box-shadow']).toContain('var(--zen-focus-ring)');
  });
});

describe('barra', () => {
  it('sem fundo, com 8 px entre os chips, que quebram linha', () => {
    expect(rule('.bar')['background-color']).toBeUndefined();
    expect(rule('.chips')).toMatchObject({
      'flex-wrap': 'wrap',
      gap: 'calc(var(--spacing) * 2)',
    });
  });

  it('no celular, as ações descem para a linha de baixo, à direita', () => {
    expect(css).toMatch(/\.bar\s*{[^}]*flex-direction: column/);
    expect(css).toMatch(/@media[^{]*768px[^{]*{\s*\.bar\s*{[^}]*flex-direction: row/);
    expect(css).toMatch(/\.actions\s*{[^}]*align-self: flex-end/);
  });
});
