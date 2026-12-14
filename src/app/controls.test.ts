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
      .filter(({ selector }) => selector.includes(':is(button, a)'))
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
    for (const { selector } of rules) {
      expect(selector).toMatch(/^:where\(.+\)(?:::placeholder)?$/);
      // Pseudo-elemento dentro de :where() é inválido: o navegador ignora a regra.
      expect(selector.replace(/::placeholder$/, '')).not.toContain('::');
    }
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
      if (!selector.includes(':is(button, a)') || !selector.includes(':focus-visible')) continue;
      if (!declarations['border-color']) continue;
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
    expect(styleWith(':is(button, a)', ':focus-visible')['box-shadow']).toBe(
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
    for (const { selector } of rules.filter(rule => rule.selector.includes(':is(button, a)'))) {
      expect(selector).toContain(':not([data-slot="toggle-group-item"])');
    }
  });
});

describe('campo', () => {
  const FIELD =
    ':is([data-slot="input-group"], [data-slot="select-trigger"], [data-slot="date-picker-trigger"], [data-field]):not(.border-transparent)';
  const fieldRules = rules.filter(({ selector }) => selector.includes('[data-slot="input-group"]'));
  const field = (suffix: string) =>
    Object.assign(
      {},
      ...fieldRules
        .filter(({ selector }) => selector === `:where(${FIELD}${suffix})`)
        .map(({ declarations }) => declarations),
    );
  const order = (suffix: string) =>
    rules.findIndex(({ selector }) => selector === `:where(${FIELD}${suffix})`);

  const FOCUS = ':is(:focus-visible, :focus-within)';
  const INVALID = ':is([aria-invalid="true"], :has([aria-invalid="true"]))';
  const DISABLED = ':is(:disabled, :has([data-slot="input-group-control"]:disabled))';
  const READ_ONLY = ':has([data-slot="input-group-control"]:read-only)';

  it('base: surface, borda forte, raio dos controles e sem sombra', () => {
    expect(field('')).toMatchObject({
      'background-color': 'var(--zen-surface)',
      'border-color': 'var(--zen-border-strong)',
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
      'box-shadow': 'none',
    });
  });

  it('hover: borda fg-subtle; foco: borda accent com halo de 3 px', () => {
    expect(field(':hover')['border-color']).toBe('var(--ds-fg-subtle)');
    expect(field(FOCUS)).toMatchObject({
      'border-color': 'var(--zen-focus-ring)',
      'box-shadow': '0 0 0 3px var(--ds-accent-subtle)',
    });
  });

  it('inválido: borda error, inclusive com foco', () => {
    expect(field(INVALID)['border-color']).toBe('var(--zen-status-error)');
    expect(order(INVALID)).toBeGreaterThan(order(FOCUS));
  });

  // O zen põe um anel também no controle de dentro, reto, e ele aparecia por cima do foco do campo.
  it('foco: só a caixa do campo desenha o anel', () => {
    const control = rules.find(
      ({ selector }) => selector === ':where([data-slot="input-group-control"])',
    );

    expect(control?.declarations).toMatchObject({ 'box-shadow': 'none', outline: 'none' });
  });

  // O Select do zen não leva o aria-invalid do FormField até o botão.
  it('select inválido num FormField também fica com borda error', () => {
    const rule = rules.find(({ selector }) =>
      selector.includes('[role="alert"]) > [data-slot="select"] > [data-slot="select-trigger"]'),
    );

    expect(rule?.declarations['border-color']).toBe('var(--zen-status-error)');
  });

  it('desabilitado: fundo subtle e texto legível, sem opacidade, por cima dos outros estados', () => {
    expect(field(DISABLED)).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
      'border-color': 'var(--zen-border)',
      color: 'var(--ds-fg-subtle)',
      opacity: '1',
    });
    for (const state of ['', ':hover', FOCUS, READ_ONLY, INVALID]) {
      expect(order(state)).toBeGreaterThan(-1);
      expect(order(DISABLED)).toBeGreaterThan(order(state));
    }
  });

  // O ComboBox desabilitado apaga de novo o controle de dentro, e o botão do olho também.
  it('desabilitado: o que está dentro do campo não fica apagado duas vezes', () => {
    const inside = (start: string) =>
      rules.find(({ selector }) => selector.startsWith(start) && selector.includes(':disabled'))
        ?.declarations;

    expect(inside(':where([data-slot="input-group-control"]')).toMatchObject({
      'background-color': 'transparent',
      color: 'inherit',
      opacity: '1',
    });
    expect(inside(':where([data-slot="input-group-addon"]')?.opacity).toBe('1');
  });

  it('textarea: não mexe no recuo lateral, que abre espaço para o botão de copiar', () => {
    const textarea = styleWith('textarea[data-slot="input-group-control"]');

    expect(textarea).toMatchObject({ 'padding-block': 'calc(var(--spacing) * 2)' });
    expect(textarea.padding).toBeUndefined();
  });

  it('busca: 8 px entre a lupa e o texto', () => {
    expect(
      styleWith('[data-align="inline-start"]', '[data-slot="input-group-control"]'),
    ).toMatchObject({ 'padding-inline-start': 'calc(var(--spacing) * 2)' });
  });

  // As barras do topo usam selects sem borda, com utilitários do Tailwind.
  it('não pega os campos sem borda', () => {
    expect(fieldRules.length).toBeGreaterThan(0);
    for (const { selector } of fieldRules) expect(selector).toContain(':not(.border-transparent)');
  });

  it('vem depois do botão, para o MultiSelect parecer campo', () => {
    const lastButton = rules.findLastIndex(({ selector }) => selector.includes(':is(button, a)'));

    expect(order('')).toBeGreaterThan(lastButton);
    expect(
      Object.assign(
        {},
        ...rules.filter(r => r.selector === ':where([data-field])').map(r => r.declarations),
      ),
    ).toMatchObject({ 'font-weight': '400' });
    expect(
      readFileSync(join(process.cwd(), 'src/components/common/MultiSelect.tsx'), 'utf8'),
    ).toContain('data-field=');
  });
});

// Regra cujo seletor é exatamente este, dentro do `:where()`.
const exact = (selector: string) =>
  Object.assign(
    {},
    ...rules.filter(r => r.selector === `:where(${selector})`).map(r => r.declarations),
  );
const RING = '0 0 0 2px var(--zen-focus-offset), 0 0 0 4px var(--zen-focus-ring)';

describe('checkbox', () => {
  const BOX = '[data-slot="checkbox"]';
  const ON = `${BOX}:is([data-checked], [data-indeterminate])`;
  // O rótulo também marca: passar o mouse nele mostra o hover na caixa.
  const HOVER = ':not([data-disabled]):is(:hover, :has(~ label:hover))';

  it('desmarcado: surface com borda forte, raio 4 e sem sombra; hover fg-subtle', () => {
    expect(exact(BOX)).toMatchObject({
      'background-color': 'var(--zen-surface)',
      'border-color': 'var(--zen-border-strong)',
      'border-radius': 'var(--radius-sm)',
      'box-shadow': 'none',
    });
    expect(exact(`${BOX}${HOVER}`)['border-color']).toBe('var(--ds-fg-subtle)');
  });

  it('marcado e indeterminado: accent, e accent-hover no hover', () => {
    expect(exact(ON)).toMatchObject({
      'background-color': 'var(--zen-primary)',
      'border-color': 'var(--zen-primary)',
    });
    expect(exact(`${ON}${HOVER}`)).toMatchObject({
      'background-color': 'var(--ds-accent-hover)',
      'border-color': 'var(--ds-accent-hover)',
    });
  });

  it('marca de 12 px, com traço de 1,5 px', () => {
    expect(exact('[data-slot="checkbox-indicator"] svg')).toMatchObject({
      width: 'calc(var(--spacing) * 3)',
      height: 'calc(var(--spacing) * 3)',
      'stroke-width': '3',
    });
  });

  it('foco: anel padrão; inválido: borda error, mesmo marcado', () => {
    expect(exact(`${BOX}:focus-visible`)['box-shadow']).toBe(RING);
    expect(exact(`${BOX}[aria-invalid="true"]`)['border-color']).toBe('var(--zen-status-error)');
    const at = (selector: string) => rules.findIndex(r => r.selector === `:where(${selector})`);
    expect(at(`${BOX}[aria-invalid="true"]`)).toBeGreaterThan(at(`${ON}${HOVER}`));
  });
});

describe('switch', () => {
  const TRACK = '[data-slot="switch"]';
  const HOVER = ':not([data-disabled]):is(:hover, :has(~ label:hover))';

  it('desligado em fg-subtle (3:1 sobre o fundo), ligado em accent', () => {
    expect(exact(TRACK)['background-color']).toBe('var(--ds-fg-subtle)');
    expect(exact(`${TRACK}${HOVER}`)['background-color']).toBe('var(--zen-fg-muted)');
    expect(exact(`${TRACK}[data-checked]`)['background-color']).toBe('var(--zen-primary)');
    expect(exact(`${TRACK}[data-checked]${HOVER}`)['background-color']).toBe(
      'var(--ds-accent-hover)',
    );
  });

  it('bolinha em accent-fg, que é clara nos dois temas', () => {
    expect(exact('[data-slot="switch-thumb"]')['background-color']).toBe('var(--zen-primary-fg)');
  });

  it('foco: anel padrão', () => {
    expect(exact(`${TRACK}:focus-visible`)['box-shadow']).toBe(RING);
  });
});

// O zen só apaga o rótulo de um <input> desabilitado; aqui o controle é um <span>.
it('checkbox e switch desabilitados apagam também o rótulo, com 8 px até ele', () => {
  expect(
    exact(':is([data-slot="checkbox"], [data-slot="switch"])[data-disabled] ~ label'),
  ).toMatchObject({ opacity: '0.5' });
  expect(exact(':has(> :is([data-slot="checkbox"], [data-slot="switch"]) ~ label)').gap).toBe(
    'calc(var(--spacing) * 2)',
  );
});

describe('segmentado', () => {
  const GROUP = '[data-slot="toggle-group"]';
  const ITEM = '[data-slot="toggle-group-item"]';

  it('grupo: fundo subtle, sem borda nem sombra, padding e gap de 4 px', () => {
    expect(exact(GROUP)).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
      'box-shadow': 'none',
      border: '0',
      gap: 'var(--spacing)',
      padding: 'var(--spacing)',
    });
  });

  it('não passa da largura da tela: rola por dentro', () => {
    expect(exact(GROUP)).toMatchObject({ 'max-width': '100%', 'overflow-x': 'auto' });
  });

  it('segmento: 28 px, raio 6, peso 600 em fg-muted; hover só muda o texto', () => {
    expect(exact(ITEM)).toMatchObject({
      height: 'calc(var(--spacing) * 7)',
      'border-radius': 'var(--radius-md)',
      'font-weight': '600',
      color: 'var(--zen-fg-muted)',
      'background-color': 'transparent',
    });
    expect(exact(`${ITEM}:hover`)).toEqual({ color: 'var(--zen-fg)' });
  });

  it('a largura do segmento não muda ao selecionar', () => {
    const pressed = exact(`${ITEM}[data-pressed]`);

    expect(exact(ITEM).border).toBe('1px solid');
    expect(Object.keys(pressed).filter(name => /^(?:padding|border$|font)/.test(name))).toEqual([]);
  });

  it('selecionado: surface com borda e sombra curta', () => {
    expect(exact(`${ITEM}[data-pressed]`)).toMatchObject({
      'background-color': 'var(--zen-surface)',
      'border-color': 'var(--zen-border)',
      'box-shadow': 'var(--ds-shadow-control)',
      color: 'var(--zen-fg)',
    });
  });

  it('foco: anel de 2 px em accent, sem folga, que o padding do grupo não corta', () => {
    expect(exact(`${ITEM}:focus-visible`)['box-shadow']).toBe('0 0 0 2px var(--zen-focus-ring)');
  });
});

describe('selo', () => {
  const BADGE = '[data-slot="badge"]';

  it('20 px, cápsula, 12 px com peso 600', () => {
    expect(exact(BADGE)).toMatchObject({
      height: 'calc(var(--spacing) * 5)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
    });
  });

  it('neutro em subtle com fg-muted; accent em accent-subtle com accent-text', () => {
    expect(exact(`${BADGE}:is([data-variant="default"], [data-variant="outline"])`)).toMatchObject({
      'border-color': 'transparent',
      'background-color': 'var(--zen-interactive-bg)',
      color: 'var(--zen-fg-muted)',
    });
    expect(exact(`${BADGE}[data-variant="primary"]`)).toMatchObject({
      'background-color': 'var(--ds-accent-subtle)',
      color: 'var(--ds-accent-text)',
    });
  });
});

describe('tag', () => {
  const TAG = '[data-slot="tag"]';
  const PLAIN = `${TAG}:not(.bg-primary)`;

  it('24 px, raio 6, surface com borda', () => {
    expect(exact(TAG)).toMatchObject({
      height: 'calc(var(--spacing) * 6)',
      'border-radius': 'var(--radius-md)',
      'font-size': 'var(--ds-text-caption)',
    });
    expect(exact(PLAIN)).toMatchObject({
      'background-color': 'var(--zen-surface)',
      'border-color': 'var(--zen-border)',
    });
  });

  it('remover com 16 px e ícone de 14 px', () => {
    const REMOVE = '[data-slot="tag-remove"]';
    expect(exact(REMOVE)).toMatchObject({
      width: 'calc(var(--spacing) * 4)',
      height: 'calc(var(--spacing) * 4)',
    });
    expect(exact(`${REMOVE} svg`)).toMatchObject({
      width: 'calc(var(--spacing) * 3.5)',
      height: 'calc(var(--spacing) * 3.5)',
    });
  });

  it('só a removível reage ao mouse', () => {
    expect(exact(`${PLAIN}:hover`)).toEqual({});
    expect(exact(`${PLAIN}:has(> [data-slot="tag-remove"]):hover`)['border-color']).toBe(
      'var(--zen-border-strong)',
    );
  });
});

describe('luz de status', () => {
  const DOT = '.w-3.h-3 > .w-2.h-2';

  it.each(['success', 'warning', 'error', 'info'])('%s: halo de 2 px no fundo do tom', tone => {
    expect(exact(`${DOT}.bg-status-${tone}`)['box-shadow']).toBe(
      `0 0 0 2px var(--zen-status-${tone}-bg)`,
    );
  });

  it('inativa em fg-subtle, sem halo', () => {
    expect(exact(`${DOT}.bg-neutral-400`)).toEqual({ 'background-color': 'var(--ds-fg-subtle)' });
  });

  // O zen não marca o StatusLight com data-slot: se ele mudar estas classes, o halo some.
  it('o zen ainda usa as classes do seletor', () => {
    const zen = readFileSync(
      join(process.cwd(), 'node_modules/@umami/react-zen/dist/index.mjs'),
      'utf8',
    );

    expect(zen).toContain('className: "relative w-3 h-3"');
    expect(zen).toContain('cn("w-2 h-2", variantColors[variant])');
    expect(zen).toContain('inactive: "bg-neutral-400"');
  });
});
