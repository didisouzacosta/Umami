// Regras do `controls.css` (E0.3): o visual dos controles do zen, conferido contra os estados
// aprovados na L1 (`design/l1-componentes/README.md`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// O vitest roda a partir da raiz do repositório.
const appPath = (file: string) => join(process.cwd(), 'src/app', file);
const read = (file: string) =>
  existsSync(appPath(file)) ? readFileSync(appPath(file), 'utf8') : '';

const css = read('controls.css').replace(/\/\*[\s\S]*?\*\//g, '');

type Rule = { selector: string; declarations: Record<string, string> };

const rules: Rule[] = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  // O formatador quebra linhas dentro dos parênteses.
  selector: selector
    .replace(/\s+/g, ' ')
    .replace(/\( | \)/g, m => m.trim())
    .trim(),
  declarations: Object.fromEntries(
    [...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.replace(/\s+/g, ' ').trim(),
    ]),
  ),
}));

// Junta as declarações das regras cujo seletor tem todos os trechos e nenhum outro estado.
const STATES = [':hover', ':active', ':focus-visible', ':disabled', '[data-loading]'];

function styleOf(variant: string, state?: string) {
  return Object.assign(
    {},
    ...rules
      .filter(({ selector }) => selector.includes(`[data-variant="${variant}"]`))
      .filter(({ selector }) => STATES.every(item => selector.includes(item) === (item === state)))
      .map(({ declarations }) => declarations),
  );
}

const styleWith = (...parts: string[]) =>
  Object.assign(
    {},
    ...rules
      .filter(({ selector }) => parts.every(part => selector.includes(part)))
      .map(({ declarations }) => declarations),
  );

describe('controls.css', () => {
  it('vem depois do theme.css no layout', () => {
    const layout = read('layout.tsx');
    const theme = layout.indexOf("'./theme.css'");

    expect(theme).toBeGreaterThan(-1);
    expect(layout.indexOf("'./controls.css'")).toBeGreaterThan(theme);
  });

  it('tem regras, e todas com especificidade zero, para os CSS Modules vencerem', () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const { selector } of rules) expect(selector).toMatch(/^:where\(.+\)$/);
  });

  it('não tem cor solta: só tokens', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i);
  });
});

describe('botão', () => {
  // O `rounded` do zen é fixo em 4 px e não lê o --zen-radius.
  it('usa o raio dos controles, com curva contínua', () => {
    const base = rules.find(({ declarations }) => declarations['border-radius']);

    expect(base?.declarations).toMatchObject({
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
  });

  it('não mexe no zero do zen, fora o foco', () => {
    const generic = rules.filter(
      ({ selector }) =>
        selector.includes('[data-variant]') && !STATES.some(state => selector.includes(state)),
    );

    expect(generic.length).toBeGreaterThan(0);
    for (const { selector, declarations } of generic) {
      if (Object.keys(declarations).some(name => name.startsWith('stroke'))) continue;
      expect(selector).toContain(':not([data-variant="zero"])');
    }
  });

  // A regra de foco vem depois da de pressionado: se mexesse na borda, apagaria o pressionado.
  it('o foco não troca a borda do outline', () => {
    for (const { selector, declarations } of rules) {
      if (!selector.includes(':focus-visible') || !declarations['border-color']) continue;
      expect(selector).toContain(':not([data-variant="outline"])');
      expect(selector).toContain(':not([data-variant="default"])');
    }
  });

  it('usa o peso 600 no rótulo, menos no zero, que só embrulha conteúdo', () => {
    const weight = rules.find(({ declarations }) => declarations['font-weight']);

    expect(weight?.declarations['font-weight']).toBe('600');
    expect(weight?.selector).toContain(':not([data-variant="zero"])');
  });

  it.each(['outline', 'default'])('%s: surface com borda forte, e subtle no hover', variant => {
    expect(styleOf(variant)).toMatchObject({
      'background-color': 'var(--zen-surface)',
      'border-color': 'var(--zen-border-strong)',
    });
    expect(styleOf(variant, ':hover')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
      'border-color': 'var(--zen-border-strong)',
    });
    expect(styleOf(variant, ':active')['border-color']).toBe('var(--ds-fg-subtle)');
  });

  it('primary: accent-hover no hover, sem ficar transparente', () => {
    expect(styleOf('primary', ':hover')).toMatchObject({
      'background-color': 'var(--ds-accent-hover)',
      opacity: '1',
    });
    expect(styleOf('primary', ':active').opacity).toBe('0.85');
  });

  it('danger: texto em canvas, com contraste nos dois temas', () => {
    expect(styleOf('danger').color).toBe('var(--ds-canvas)');
    expect(styleOf('danger', ':hover').opacity).toBe('0.92');
    expect(styleOf('danger', ':active').opacity).toBe('0.85');
  });

  it('link: accent-text, sem altura nem padding', () => {
    expect(styleOf('link')).toMatchObject({
      color: 'var(--ds-accent-text)',
      height: 'auto',
      padding: '0',
      'text-underline-offset': 'auto',
    });
  });

  it('foco: anel de 2 px em accent com folga de 2 px em surface', () => {
    expect(styleWith(':focus-visible')['box-shadow']).toBe(
      '0 0 0 2px var(--zen-focus-offset), 0 0 0 4px var(--zen-focus-ring)',
    );
  });

  it('carregando: continua opaco, apesar de desabilitado, e o spinner segue o texto', () => {
    const disabled = rules.findIndex(({ selector }) => selector.includes(':disabled'));
    const loading = rules.findIndex(
      ({ selector, declarations }) => selector.includes('[data-loading]') && declarations.opacity,
    );

    expect(rules[disabled]?.declarations.opacity).toBe('0.5');
    expect(rules[loading]?.declarations.opacity).toBe('1');
    expect(loading).toBeGreaterThan(disabled);
    expect(styleWith('.zen-spinner-fill').stroke).toBe('currentColor');
  });

  // Os itens do segmentado também têm data-variant e data-size.
  it('não pega os itens do segmentado', () => {
    for (const { selector } of rules.filter(rule => rule.selector.includes('[data-variant'))) {
      expect(selector).toContain(':not([data-slot="toggle-group-item"])');
    }
  });
});
