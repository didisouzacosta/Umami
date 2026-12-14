// Vazio, erro e carregamento (E0.4.4), conferidos contra a L2.3.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const EMPTY = 'src/components/common/Empty.module.css';
const SKELETON = 'src/components/ds/Skeleton.module.css';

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
const empty = load(EMPTY);
const skeleton = load(SKELETON);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of [EMPTY, SKELETON]) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('vazio', () => {
  it('compacto: só a mensagem, 13 px em fg-muted, no centro do espaço', () => {
    expect(empty('.compact')).toMatchObject({
      display: 'grid',
      'place-content': 'center',
      height: '100%',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'text-align': 'center',
    });
  });

  it('completo: 16 px entre os grupos, centrado', () => {
    expect(empty('.full')).toMatchObject({
      gap: 'calc(var(--spacing) * 4)',
      'align-items': 'center',
      'justify-content': 'center',
      'text-align': 'center',
    });
  });

  it('ícone num quadrado accent-subtle de 40 px, com raio 10', () => {
    expect(empty('.icon')).toMatchObject({
      width: 'calc(var(--spacing) * 10)',
      height: 'calc(var(--spacing) * 10)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--ds-accent-subtle)',
      color: 'var(--ds-accent-text)',
    });
  });

  it('título SemiBold e descrição de 13 px em fg-muted', () => {
    expect(empty('.title')['font-weight']).toBe('600');
    expect(empty('.description')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });
});

describe('skeleton', () => {
  it('blocos subtle com raio 4, que nunca passam do espaço', () => {
    expect(skeleton('.block')).toMatchObject({
      'max-width': '100%',
      'border-radius': 'var(--radius-sm)',
      'background-color': 'var(--zen-interactive-bg)',
    });
  });

  it('o bloco da variação é uma pílula, como o selo', () => {
    expect(skeleton('.change')['border-radius']).toBe('999px');
  });

  it('só anima quando a pessoa não pediu menos movimento', () => {
    const css = stripCssComments(readSource(SKELETON));
    const [, allowed] = css.split('@media (prefers-reduced-motion: no-preference)');
    expect(allowed).toContain('animation:');
    expect(css.match(/animation:/g)).toHaveLength(1);
  });

  it('a linha da lista e a da tabela têm a altura das de verdade', () => {
    const list = load('src/components/metrics/ListTable.module.css');
    const table = load('src/components/ds/DataTable.module.css');
    expect(skeleton('.row')['min-height']).toBe(list('.row')['min-height']);
    expect(skeleton('.list').gap).toBe(list('.rows').gap);
    expect(skeleton('.tableRow')['min-height']).toBe(table('.table > tbody > tr')['min-height']);
  });

  it('os cartões usam a grade e o recuo dos de verdade', () => {
    const table = load('src/components/ds/DataTable.module.css');
    for (const name of ['grid-template-columns', 'gap']) {
      expect(skeleton('.cards')[name]).toBe(table('.cards')[name]);
    }
    for (const name of ['padding', 'border', 'border-radius', 'background-color']) {
      expect(skeleton('.card')[name]).toBe(table('.card')[name]);
    }
  });
});

describe('textos', () => {
  const dir = join(process.cwd(), 'public/intl/messages');
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8'));

  it('"Tentar de novo" e "Carregando" existem nos 54 idiomas', () => {
    expect(labels.tryAgain).toBe('label.try-again');
    expect(labels.loading).toBe('label.loading');

    const files = readdirSync(dir).filter(file => file.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const file of files) {
      const { label } = read(file);
      expect(label['try-again'], file).toBeTruthy();
      expect(label.loading, file).toBeTruthy();
    }
    expect(read('pt-BR.json').label['try-again']).toBe('Tentar de novo');
  });
});
