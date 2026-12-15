// Formulário do link do site (E3.4.2), conferido contra a L7.3 (`l7-3-compartilhar-{novo,editar}`):
// Tema e Filtros um embaixo do outro abaixo de 768 e lado a lado a partir dele, com o Tema primeiro;
// o divisor; e as seções sempre em duas colunas, com 16 px entre elas.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const DIR = 'src/app/(main)/websites/[websiteId]/settings';
const CSS = `${DIR}/ShareEditForm.module.css`;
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

const form = () => readFileSync(join(process.cwd(), DIR, 'ShareEditForm.tsx'), 'utf8');

it('só usa tokens: nenhuma cor solta', () => {
  const css = source();
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('Tema e Filtros', () => {
  it('abaixo de 768, um embaixo do outro, com 16 entre eles', () => {
    expect(rule('.options')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'minmax(0, 1fr)',
      gap: 'calc(var(--spacing) * 4)',
    });
  });

  it('a partir de 768, lado a lado, em duas colunas iguais', () => {
    expect(wide('.options')).toMatchObject({
      'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
    });
  });

  it('a chave dos Filtros fica no meio da altura do segmentado (36)', () => {
    expect(rule('.filters :has(> [data-slot="switch"])')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'min-height': 'calc(var(--spacing) * 9)',
    });
    expect(form()).toContain('className={styles.filters}');
  });

  it('o Tema vem antes dos Filtros', () => {
    const code = form();
    expect(code.indexOf('name="theme"')).toBeGreaterThan(-1);
    expect(code.indexOf('name="theme"')).toBeLessThan(code.indexOf('name="allowFilter"'));
  });
});

describe('link para compartilhar', () => {
  it('o endereço inteiro, em mono, quebrando em mais linhas se precisar', () => {
    // Mono 12, como o ID do site nos cartões (E3.2.2), e o campo cresce com o endereço.
    expect(rule('.url textarea')).toMatchObject({
      'field-sizing': 'content',
      resize: 'none',
      'font-family': 'var(--zen-font-family-mono)',
      'font-size': 'var(--ds-text-caption)',
    });
    expect(form()).toContain('asTextArea');
    expect(form()).toContain('className={styles.url}');
  });
});

describe('divisor', () => {
  it('linha de 1 px em border, sem margem própria', () => {
    expect(rule('.divider')).toMatchObject({
      margin: '0',
      border: '0',
      'border-block-start': '1px solid var(--zen-border)',
    });
  });
});

describe('seções', () => {
  it('duas colunas em todos os tamanhos, com 16 entre elas', () => {
    expect(rule('.sections')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
      gap: 'calc(var(--spacing) * 4)',
    });
    // Nada de três colunas no largo, como era antes.
    expect(wide('.sections')['grid-template-columns']).toBeUndefined();
    expect(form()).not.toContain("lg: 'repeat(3, 1fr)'");
  });

  it('10 do título às opções e 26 de passo entre as opções, como no quadro', () => {
    expect(rule('.section')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 2.5)',
    });
    expect(rule('.items')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 2)',
    });
  });

  it('título da seção em heading-s', () => {
    expect(rule('.sectionTitle')).toMatchObject({
      margin: '0',
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'line-height': 'var(--ds-text-heading-s--line-height)',
    });
  });
});
