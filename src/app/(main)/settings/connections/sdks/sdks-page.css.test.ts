// Página SDKs (UMI-35), conferida contra a L12.2 (`design/l12-conexoes/l12-2-sdks-*.png`).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/app/(main)/settings/connections/sdks/SdksPage.module.css';

const rules = () => parseCssRules(readSource(CSS));
const rule = (selector: string) =>
  Object.assign(
    {},
    ...rules()
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );

it('só usa tokens: nenhuma cor nem medida solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  // Só 1px (bordas) e as larguras dos media queries fogem do `--spacing`.
  expect(css.replace(/\(min-width: \d+px\)/g, '')).not.toMatch(
    /\b(?!1px)\d+(?:\.\d+)?(?:px|rem)\b/,
  );
});

describe('coluna', () => {
  it('768 de conteúdo, alinhada à esquerda, cartões a 24', () => {
    expect(rule('.page')).toMatchObject({
      'max-width': 'var(--ds-layout-form)',
      gap: 'calc(var(--spacing) * 6)',
    });
    expect(rule('.page')).not.toHaveProperty('margin-inline');
  });

  it('o seletor de site ocupa a largura toda no celular e 232 a partir de 768', () => {
    const [phone, desktop] = rules().filter(item => item.selector === '.websiteSelect');
    expect(phone.declarations.width).toBe('100%');
    expect(desktop.declarations.width).toBe('calc(var(--spacing) * 58)');
  });
});

describe('opções do script', () => {
  it('caixa com borda e raio de cartão, linhas separadas por borda', () => {
    expect(rule('.options')).toMatchObject({
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
    });
    expect(rule('.option + .option')).toMatchObject({
      'border-top': '1px solid var(--zen-border)',
    });
  });

  it('o atributo em mono e a explicação em fg-muted', () => {
    expect(rule('.optionName')).toMatchObject({
      'font-family': 'var(--zen-font-family-mono)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
    expect(rule('.optionDescription')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });

  it('a partir de 768, duas colunas: 200 para o atributo (232 com o recuo)', () => {
    const grid = rules().filter(item => item.selector === '.option');
    expect(
      grid.some(
        item =>
          item.declarations['grid-template-columns'] === 'calc(var(--spacing) * 50) minmax(0, 1fr)',
      ),
    ).toBe(true);
  });
});

describe('cartão', () => {
  it('surface com borda, raio de cartão e 24 de recuo (16 no celular)', () => {
    const [phone, desktop] = rules().filter(item => item.selector === '.card');
    expect(phone.declarations).toMatchObject({
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface)',
      padding: 'calc(var(--spacing) * 4)',
      gap: 'calc(var(--spacing) * 4)',
    });
    expect(desktop.declarations.padding).toBe('calc(var(--spacing) * 6)');
  });

  it('título em heading-m e descrição em body-s, como no quadro', () => {
    expect(rule('.cardTitle')).toMatchObject({
      'font-size': 'var(--ds-text-heading-m)',
      'line-height': 'var(--ds-text-heading-m--line-height)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
    });
    expect(rule('.cardDescription')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
  });
});

describe('subtítulos dos cartões', () => {
  it('heading-s, como o "Opções do script" e o "Eventos" do layout', () => {
    expect(rule('.subtitle')).toMatchObject({
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
    });
  });

  it('o texto embaixo do subtítulo: body-s no celular e body a partir de 768', () => {
    const [phone, desktop] = rules().filter(item => item.selector === '.text');
    expect(phone.declarations['font-size']).toBe('var(--ds-text-body-s)');
    expect(desktop.declarations['font-size']).toBe('var(--ds-text-body)');
  });
});
