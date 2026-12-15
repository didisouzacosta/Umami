// Cartão "Mapas de calor" (E3.3.1, UMR-195), conferido contra a L7.2
// (`l7-2-configuracoes-desligado` e `l7-2-configuracoes-mapas`).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/app/(main)/websites/[websiteId]/settings/WebsiteReplaySettings.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

it('só usa tokens: nenhuma cor nem medida solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  // Só 1px (bordas) e 0 fora dos tokens.
  expect(css.replace(/\b1px\b/g, '')).not.toMatch(/\d+(?:\.\d+)?(?:px|rem|em)\b/);
});

describe('cabeçalho', () => {
  it('a chave fica no meio da altura do título e da descrição', () => {
    expect(rule('.card div:has(> .toggle)')).toMatchObject({ 'align-self': 'center' });
  });
});

describe('taxa de amostragem', () => {
  it('rótulo à esquerda e a porcentagem à direita, em body-s 13/18', () => {
    expect(rule('.sampleHeader')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      gap: 'calc(var(--spacing) * 4)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
    expect(rule('.sampleLabel')).toMatchObject({ color: 'var(--zen-fg)' });
    expect(rule('.sampleValue')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-variant-numeric': 'tabular-nums',
    });
  });

  it('6 entre o rótulo e o slider, que estica com a coluna', () => {
    expect(rule('.sample')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 1.5)',
    });
    expect(rule('.slider')).toMatchObject({ width: '100%' });
  });

  it('trilho de 4 em border-strong, como no quadro', () => {
    expect(rule('.slider [data-slot="slider-track"]')).toMatchObject({
      height: 'var(--spacing)',
      'background-color': 'var(--zen-border-strong)',
    });
  });
});

describe('código dos mapas de calor', () => {
  it('um divisor de 1 px em border separa a amostragem do código', () => {
    expect(rule('.divider')).toMatchObject({
      margin: '0',
      border: '0',
      'border-top': '1px solid var(--zen-border)',
    });
  });

  it('título em heading-s, descrição em body-s fg-muted, 8 entre eles e até o bloco', () => {
    expect(rule('.code')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 2)',
      'min-width': '0',
    });
    expect(rule('.codeTitle')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
    });
    expect(rule('.codeDescription')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });

  it('o código quebra em qualquer ponto, como no quadro (4 linhas em 375)', () => {
    expect(rule('.card [data-slot="code-block"] code')).toMatchObject({
      'word-break': 'break-all',
    });
  });

  it('o copiar tem 24 e cabe no cabeçalho de 40 do bloco', () => {
    // Sem caixa de linha em volta: o cabeçalho não cresce.
    expect(rule('.copy')).toMatchObject({ display: 'flex' });
    expect(rule('.copy button')).toMatchObject({
      width: 'calc(var(--spacing) * 6)',
      height: 'calc(var(--spacing) * 6)',
      'min-width': '0',
      padding: '0',
    });
  });
});

describe('miolo', () => {
  it('24 entre as partes, "Salvar" à direita', () => {
    expect(rule('.body')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 6)',
      'min-width': '0',
    });
    expect(rule('.actions')).toMatchObject({ display: 'flex', 'justify-content': 'flex-end' });
  });
});
