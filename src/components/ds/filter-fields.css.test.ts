// Editor de filtros (E0.6.8), conferido contra a L4.2 (design/l4-componentes-analytics/README.md).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const css = stripCssComments(readSource('src/components/ds/FilterFields.module.css'));
// Até a primeira `@container`, o largo; depois dela, o do celular.
const [wideCss, phoneCss = ''] = css.split(/@container[^{]*\{/);
const read = (source: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(source)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );
const wide = read(wideCss);
const phone = read(phoneCss);

it('só usa tokens: nenhuma cor nem medida solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css.replace(/@(?:container|media)[^{]*\{/g, '').replace(/\b1px\b/g, '')).not.toMatch(
    /\b\d*\.?\d+(?:px|rem|em)\b/,
  );
});

it('no celular, o valor de várias escolhas tem o texto dos outros campos (16 px, como o zen)', () => {
  expect(css).toMatch(
    /@media \(width < 768px\) \{\s*\.control > \[data-field\] \{\s*font-size: var\(--text-base\);/,
  );
});

describe('lista de campos', () => {
  it('itens de 180 px, com 12 de recuo e a borda à direita', () => {
    expect(wide('.fields')).toMatchObject({
      width: 'calc(var(--spacing) * 48)',
      'padding-inline-end': 'calc(var(--spacing) * 3)',
      'border-inline-end': '1px solid var(--zen-border)',
      'overflow-y': 'auto',
    });
  });

  it('item de 32 px com hover e anel de foco', () => {
    expect(wide('.field')['min-height']).toBe('calc(var(--spacing) * 8)');
    expect(wide('.field:hover')['background-color']).toBe('var(--zen-interactive-bg)');
    expect(wide('.field:focus-visible')['box-shadow']).toContain('var(--zen-focus-ring)');
  });

  it('título do grupo em overline', () => {
    expect(wide('.groupTitle')).toMatchObject({
      'font-size': 'var(--ds-text-overline)',
      'text-transform': 'uppercase',
    });
  });
});

describe('linha', () => {
  it('operador de 200 px, valor no resto e o remover que não encolhe', () => {
    expect(wide('.controls')['grid-template-columns']).toBe(
      'minmax(0, calc(var(--spacing) * 50)) minmax(0, 1fr) auto',
    );
  });

  it('o nome é heading-s e trunca', () => {
    expect(wide('.name')).toMatchObject({
      'font-size': 'var(--ds-text-heading-s)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
      'text-overflow': 'ellipsis',
    });
  });
});

describe('no celular', () => {
  it('a lista dá lugar ao botão "+"', () => {
    expect(wide('.add').display).toBe('none');
    expect(phone('.add').display).toBe('block');
    expect(phone('.fields').display).toBe('none');
  });

  it('operador em cima, na largura toda; valor e remover embaixo', () => {
    expect(phone('.controls')['grid-template-columns']).toBe('minmax(0, 1fr) auto');
    expect(phone('.controls > :first-child')['grid-column']).toBe('1 / -1');
  });
});

describe('telas', () => {
  it('o editor lê a URL ao abrir: o botão não precisa de `key`', () => {
    const controls = readSource('src/app/(main)/websites/[websiteId]/WebsiteControls.tsx');
    expect(controls).not.toContain('key={query.excludeBounce');
    expect(readSource('src/components/input/WebsiteFilterButton.tsx')).toContain('onOpenChange');
  });

  it('nenhum modal montado à mão, nem a regra que segurava "Excluir rejeição"', () => {
    const bar = readSource('src/components/input/FilterBar.tsx');
    expect(bar).toContain("from '@/components/ds/Modal'");
    expect(bar).not.toContain('ControlledDialog');
    expect(readSource('src/components/input/WebsiteFilterButton.tsx')).not.toContain('absolute');
    expect(readSource('src/app/modals.css')).not.toContain('checkbox-field');
  });

  it('o remover tem nome e diz qual linha sai', () => {
    const source = readSource('src/components/ds/FilterFields.tsx');
    expect(source).toContain('labels.removeFilter');
    expect(source).toContain('aria-describedby');
  });
});
