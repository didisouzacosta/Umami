// Contêiner e cabeçalho de página (E1.1.1), conferidos contra a L5.1.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const BODY = 'src/components/common/PageBody.module.css';
const HEADER = 'src/components/common/PageHeader.module.css';
const THEME = 'src/app/theme.css';

const rulesOf = (path: string) => parseCssRules(readSource(path));
const pick = (path: string, selector: string, media?: string) => {
  const css = stripCssComments(readSource(path));
  // Só o bloco pedido: o que vem depois dele, até o próximo @media.
  const source = media ? (css.split(media)[1] ?? '').split('@media')[0] : css.split('@media')[0];
  return Object.assign(
    {},
    ...parseCssRules(source)
      .filter(rule => rule.selector === selector)
      .map(rule => rule.declarations),
  );
};
const S = (n: number) => `calc(var(--spacing) * ${n})`;
const TABLET = '@media (min-width: 768px)';
const DESKTOP = '@media (min-width: 1024px)';

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of [BODY, HEADER]) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('tokens de layout e o título de 24', () => {
  const root = Object.assign(
    {},
    ...rulesOf(THEME)
      .filter(rule => rule.selector === ':root')
      .map(rule => rule.declarations),
  );

  it('conteúdo de 1152 e formulário de 768', () => {
    expect(root['--ds-layout-content']).toBe('72rem');
    expect(root['--ds-layout-form']).toBe('48rem');
  });

  it('heading-xl: 24/32 SemiBold, como o estilo S:11 do FigCraft', () => {
    expect(root['--ds-text-heading-xl']).toBe('1.5rem');
    expect(root['--ds-text-heading-xl--line-height']).toBe('2rem');
    expect(root['--ds-text-heading-xl--font-weight']).toBe('600');
    expect(root['--ds-text-heading-xl--letter-spacing']).toBe('-0.01em');
  });
});

describe('PageBody', () => {
  it('celular: margem 16, começa 24 abaixo da barra e termina com 48', () => {
    expect(pick(BODY, '.body')).toMatchObject({
      'box-sizing': 'border-box',
      width: '100%',
      'margin-inline': 'auto',
      'padding-inline': S(4),
      'padding-top': S(6),
      'padding-bottom': S(12),
    });
  });

  it('até 1152 de conteúdo, mais as margens de 24, centralizado', () => {
    expect(pick(BODY, '.body')['max-width']).toBe(`calc(var(--ds-layout-content) + ${S(12)})`);
  });

  it('a partir de 768: margem 24', () => {
    expect(pick(BODY, '.body', TABLET)['padding-inline']).toBe(S(6));
  });

  it('a partir de 1024: começa 32 abaixo da barra', () => {
    expect(pick(BODY, '.body', DESKTOP)['padding-top']).toBe(S(8));
  });

  it('formulário: 768 de conteúdo', () => {
    expect(pick(BODY, '.form')['max-width']).toBe(`calc(var(--ds-layout-form) + ${S(12)})`);
  });

  it('um PageBody dentro de outro não soma recuos', () => {
    expect(pick(BODY, '.body .body')).toMatchObject({ padding: '0' });
    expect(pick(BODY, '.body .form')['max-width']).toBe('var(--ds-layout-form)');
  });
});

describe('PageHeader', () => {
  it('sem borda e sem recuo: quem separa é o espaço de 24 até o conteúdo', () => {
    for (const selector of ['.header', '.inline']) {
      const rule = pick(HEADER, selector);
      expect(rule['margin-bottom']).toBe(S(6));
      expect(rule).not.toHaveProperty('border-bottom');
      expect(rule).not.toHaveProperty('padding-block');
    }
    expect(stripCssComments(readSource(HEADER))).not.toMatch(/border-bottom/);
  });

  // E3.1.2 (UMR-191): sem rótulo, a primeira linha da grade fica vazia e o `row-gap` empurrava o título e
  // as ações 4 px para baixo do quadro.
  it('em linha: os 4 px entre o rótulo e o título ficam no rótulo, e sem rótulo não sobra espaço', () => {
    expect(pick(HEADER, '.inline')).not.toHaveProperty('row-gap');
    expect(pick(HEADER, '.label')).toMatchObject({ 'margin-bottom': S(1) });
  });

  it('título em heading-xl (24 SemiBold)', () => {
    expect(pick(HEADER, '.title')).toMatchObject({
      margin: '0',
      'font-size': 'var(--ds-text-heading-xl)',
      'line-height': 'var(--ds-text-heading-xl--line-height)',
      'font-weight': 'var(--ds-text-heading-xl--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-xl--letter-spacing)',
    });
  });

  it('descrição em body-s, fg-muted, 4 abaixo do título', () => {
    expect(pick(HEADER, '.description')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
    });
    expect(pick(HEADER, '.texts')).toMatchObject({ display: 'flex', gap: S(1) });
  });

  it('wrapDescription (L12): a descrição inteira em body, quebrando linha, sem o limite de 600', () => {
    expect(pick(HEADER, '.descriptionWrap')).toEqual({
      'max-width': 'none',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'white-space': 'normal',
      'overflow-wrap': 'anywhere',
    });
  });

  it('celular: identidade e ações empilhadas, 16 entre elas', () => {
    expect(pick(HEADER, '.header')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: S(4),
    });
  });

  it('a partir de 768: ações à direita, na linha do título', () => {
    expect(pick(HEADER, '.header', TABLET)).toMatchObject({
      'grid-template-columns': 'minmax(0, 1fr) auto',
      'align-items': 'center',
    });
  });
});
