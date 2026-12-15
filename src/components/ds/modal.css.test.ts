// Modal e barra de progresso (E0.5.3), conferidos contra a L3.2 e as opções da L4.2.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const MODAL = 'src/components/ds/Modal.module.css';
const PROGRESS = 'src/components/ds/ProgressBar.module.css';
const LEGACY = 'src/app/modals.css';

const load = (path: string) => {
  const rules = parseCssRules(readSource(path));
  return (selector: string) =>
    Object.assign(
      {},
      ...rules
        .filter(rule => rule.selector === selector || rule.selector.split(', ').includes(selector))
        .map(rule => rule.declarations),
    );
};
const modal = load(MODAL);

/** Os valores de um atalho (`padding: a b c d`), sem partir o que está entre parênteses. */
const splitValues = (value: string) => {
  const parts = [''];
  let depth = 0;
  for (const char of value) {
    depth += char === '(' ? 1 : char === ')' ? -1 : 0;
    if (char === ' ' && depth === 0) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.filter(Boolean);
};
const progress = load(PROGRESS);
const legacy = load(LEGACY);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of [MODAL, PROGRESS, LEGACY]) {
    const css = stripCssComments(readSource(path));
    expect(css, path).not.toBe('');
    expect(css, path).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('moldura', () => {
  it('raised, com borda, raio 14 e a sombra das sobreposições', () => {
    expect(modal('.panel')).toMatchObject({
      'background-color': 'var(--zen-surface-raised)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-modal)',
      'corner-shape': 'var(--ds-corner-shape)',
      'box-shadow': 'var(--ds-shadow-overlay)',
    });
    const theme = readSource('src/app/theme.css');
    expect(theme).toContain('--ds-radius-modal: 0.875rem;');
    expect(theme).toContain('--ds-radius-sheet: 1.125rem;');
  });

  it('P 400, M 600, G 800 e tela cheia até 1320, sem passar da tela', () => {
    expect(modal('.P').width).toBe('calc(var(--spacing) * 100)');
    expect(modal('.M').width).toBe('calc(var(--spacing) * 150)');
    expect(modal('.G').width).toBe('calc(var(--spacing) * 200)');
    expect(modal('.full').width).toBe('calc(var(--spacing) * 330)');
    expect(modal('.popup')['max-width']).toBe('100%');
  });

  it('no celular, com controle no cabeçalho, o título fica na altura do ×', () => {
    const title = modal('.panel:not([data-shape="center"]) .header:has(> .headerAction) > .title');
    expect(title['align-items']).toBe('center');
    expect(title['min-height']).toBe('calc(var(--spacing) * 8)');
  });

  it('os modais ainda não trocados têm a mesma moldura e o mesmo fundo', () => {
    const frame = legacy(':where([data-slot="modal"] [data-slot="dialog"])');
    for (const name of ['background-color', 'border', 'border-radius', 'box-shadow']) {
      expect(frame[name], name).toBe(modal('.panel')[name]);
    }
    expect(legacy(':where([data-slot="modal-backdrop"])')['background-color']).toBe(
      'var(--ds-backdrop)',
    );
  });

  it('o modal com foco não ganha o contorno do navegador', () => {
    expect(legacy(':where([data-slot="modal"])').outline).toBe('none');
  });

  it('modals.css vem depois do tema e tem especificidade zero', () => {
    const layout = readSource('src/app/layout.tsx');
    expect(layout.indexOf("'./modals.css'")).toBeGreaterThan(layout.indexOf("'./theme.css'"));
    for (const { selector } of parseCssRules(readSource(LEGACY))) {
      expect(selector).toMatch(/^:where\(.+\)(?:::after)?$/);
    }
  });
});

describe('cabeçalho, corpo e rodapé', () => {
  it('título heading-m, que quebra em vez de ser cortado', () => {
    expect(modal('.title')).toMatchObject({
      'font-size': 'var(--ds-text-heading-m)',
      'line-height': 'var(--ds-text-heading-m--line-height)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
      'overflow-wrap': 'anywhere',
    });
  });

  it('só o corpo rola, com recuo de 24', () => {
    expect(modal('.panel').display).toBe('flex');
    expect(modal('.body')).toMatchObject({
      flex: '1 1 auto',
      'min-height': '0',
      'overflow-y': 'auto',
    });
    expect(modal('.panel')['--modal-inset']).toBe('calc(var(--spacing) * 6)');
  });

  it('o rodapé fica preso embaixo, com os botões à direita e 8 entre eles', () => {
    expect(modal('.footer')).toMatchObject({
      position: 'sticky',
      bottom: '0',
      'justify-content': 'flex-end',
      gap: 'calc(var(--spacing) * 2)',
      'background-color': 'var(--zen-surface-raised)',
    });
  });

  // E0.6.11: com padding físico, nos idiomas da direita para a esquerda o título ficava longe da
  // borda, e o espaço do × do lado errado.
  it('usa lados lógicos: o espaço do × fica do lado dele em qualquer idioma', () => {
    expect(modal('.header')).toMatchObject({
      'padding-block': 'calc(var(--spacing) * 4)',
      'padding-inline': 'var(--modal-inset) calc(var(--spacing) * 16)',
    });
    for (const { selector, declarations } of parseCssRules(readSource(MODAL))) {
      for (const [name, value] of Object.entries(declarations)) {
        expect(name, selector).not.toMatch(/left|right/);
        if (/^(padding|margin|inset)$/.test(name)) {
          const [, inlineEnd = '', , inlineStart = inlineEnd] = splitValues(value);
          expect(inlineStart, `${selector} ${name}`).toBe(inlineEnd);
        }
      }
    }
  });

  // E1.3.2: sem ×, o cabeçalho não guarda os 64 do botão: 16 em cima e embaixo (L5.3 e L11.1).
  it('obrigatório, sem ×, o cabeçalho fica justo ao título', () => {
    const source = readSource('src/components/ds/Modal.tsx');
    expect(source).toContain('data-required={isRequired || undefined}');
    expect(source.replace(/\s+/g, ' ')).toContain('isRequired={isRequired}');
    expect(modal('.panel[data-required] .header')).toMatchObject({
      'min-height': '0',
      'padding-block': 'calc(var(--spacing) * 4)',
    });
  });

  // E1.3.1: o 2FA exigido (L5.3) tem o título no centro, 16 do topo e 16 acima do texto, sem linha.
  it('título no centro, sem linha de cabeçalho, quando o modal pede', () => {
    expect(readSource('src/components/ds/Modal.tsx')).toContain(
      'data-centered={isCentered || undefined}',
    );
    expect(modal('.panel[data-centered] .header')).toMatchObject({
      'min-height': '0',
      padding: 'calc(var(--spacing) * 4) var(--modal-inset)',
      'justify-content': 'center',
      'text-align': 'center',
    });
  });

  it('o botão à esquerda empurra os outros para a direita', () => {
    expect(modal('.footerStart')['margin-inline-end']).toBe('auto');
  });
});

describe('celular', () => {
  it('painel inferior: raio 18 só em cima, até 92% da altura e 32 de recuo embaixo', () => {
    expect(modal('.panel[data-shape="sheet"]')).toMatchObject({
      'border-radius': 'var(--ds-radius-sheet) var(--ds-radius-sheet) 0 0',
      'border-bottom': '0',
    });
    expect(modal('.popup.sheet')['max-height']).toBe('92dvh');
    expect(modal('.panel:not([data-shape="center"])')['--modal-inset-bottom']).toBe(
      'max(calc(var(--spacing) * 8), env(safe-area-inset-bottom))',
    );
  });

  it('alça de 36 × 4, só visual', () => {
    expect(modal('.handle')).toMatchObject({
      width: 'calc(var(--spacing) * 9)',
      height: 'var(--spacing)',
      'background-color': 'var(--zen-border-strong)',
      'pointer-events': 'none',
    });
  });

  // E0.6.11: no quadro, o × da tela cheia com margem de 16 fica 6 px mais perto da borda.
  it('na tela cheia com margem de 16, o × fica no lugar do quadro', () => {
    expect(modal('.close')['inset-inline-end']).toBe('calc(var(--spacing) * 4)');
    expect(modal('.panel[data-compact] .close')['inset-inline-end']).toBe(
      'calc(var(--modal-inset) - var(--spacing) * 1.5)',
    );
  });

  it('tela cheia ocupa a tela, sem canto nem sombra', () => {
    expect(modal('.popup.fullscreen')).toMatchObject({ width: '100%', height: '100dvh' });
    expect(modal('.panel[data-shape="fullscreen"]')).toMatchObject({
      border: '0',
      'border-radius': '0',
      'box-shadow': 'none',
    });
  });

  it('botões na largura toda, menos quando há um à esquerda', () => {
    expect(
      modal('.panel:not([data-shape="center"]) .footer:not(:has(> .footerStart)) > *').flex,
    ).toBe('1 1 0');
  });
});

describe('barra de progresso', () => {
  it('trilho subtle e valor accent, 4 px em cápsula; 2 px na divisa do modal', () => {
    expect(progress('.track')).toMatchObject({
      height: 'var(--spacing)',
      'border-radius': '999px',
      'background-color': 'var(--zen-interactive-bg)',
    });
    expect(progress('.indicator')['background-color']).toBe('var(--zen-primary)');
    expect(progress('.thin .track').height).toBe('calc(var(--spacing) / 2)');
  });

  it('a indeterminada corre; com movimento reduzido, pulsa no lugar', () => {
    const css = stripCssComments(readSource(PROGRESS));
    const [base, reduced] = css.split('@media (prefers-reduced-motion: reduce)');
    expect(base).toMatch(/\.indeterminate \.indicator \{[^}]*animation: run /);
    expect(reduced).toMatch(/\.indeterminate \.indicator \{[^}]*animation: pulse /);
  });

  it('o tema não para a barra com movimento reduzido', () => {
    const css = readSource('src/app/theme.css').replace(/\s+/g, '');
    expect(css).toContain(':not(.animate-spin):not([data-progress]),');
  });
});

describe('textos', () => {
  const dir = join(process.cwd(), 'public/intl/messages');
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8'));

  it('"Salvando" e "Excluindo" existem nos 54 idiomas', () => {
    expect(labels.saving).toBe('label.saving');
    expect(labels.deleting).toBe('label.deleting');

    const files = readdirSync(dir).filter(file => file.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const file of files) {
      const { label } = read(file);
      expect(label.saving, file).toBeTruthy();
      expect(label.deleting, file).toBeTruthy();
    }
    expect(read('pt-BR.json').label.saving).toBe('Salvando');
    expect(read('pt-BR.json').label.deleting).toBe('Excluindo');
  });
});

describe('DialogButton', () => {
  it('nenhuma tela passa largura ou altura: só o tamanho', () => {
    const root = join(process.cwd(), 'src');
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
      file => file.endsWith('.tsx') && !file.endsWith('.test.tsx'),
    );
    for (const file of files) {
      const source = readFileSync(join(root, file), 'utf8');
      for (const [tag] of source.matchAll(
        /<(?:DialogButton|SavedDefinitionEditButton)\b(?:=>|\{[^{}]*\}|[^>{}])*/g,
      )) {
        expect(tag, file).not.toMatch(/\b(?:min)?(?:width|height)=/i);
        // Sem título, o cabeçalho fica vazio e o modal sem nome para o leitor de tela.
        expect(tag, file).not.toContain('title={null}');
      }
    }
  });
});
