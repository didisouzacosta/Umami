// Ícone do site e total ao lado do minigráfico (E3.1.1), conferidos contra a L7.1.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const FILES = {
  icon: 'src/components/ds/SiteIcon.module.css',
  sparkline: 'src/app/(main)/websites/WebsiteSparkline.module.css',
  page: 'src/app/(main)/websites/WebsitesPage.module.css',
  table: 'src/app/(main)/websites/WebsitesTable.module.css',
};

const load = (path: string) => {
  const rules = parseCssRules(readSource(path));
  return (selector: string) =>
    Object.assign(
      {},
      ...rules
        .filter(rule => rule.selector.split(', ').includes(selector))
        .map(rule => rule.declarations),
    );
};
const icon = load(FILES.icon);
const sparkline = load(FILES.sparkline);
const page = load(FILES.page);

it('só usa tokens: nenhuma cor solta', () => {
  for (const path of Object.values(FILES)) {
    const css = stripCssComments(readSource(path));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  }
});

describe('ícone do site', () => {
  it('quadrado de 24 px, raio 6, accent-subtle, sem encolher na coluna', () => {
    expect(icon('.icon')).toMatchObject({
      'flex-shrink': '0',
      width: 'calc(var(--spacing) * 6)',
      height: 'calc(var(--spacing) * 6)',
      'border-radius': 'var(--radius-md)',
      'background-color': 'var(--ds-accent-subtle)',
    });
  });

  it('inicial 12 px SemiBold em accent-text, no centro', () => {
    expect(icon('.icon')).toMatchObject({
      display: 'grid',
      'place-content': 'center',
      color: 'var(--ds-accent-text)',
      'font-size': 'var(--ds-text-caption)',
      'font-weight': '600',
    });
  });

  it('o favicon tem 16 px', () => {
    expect(icon('.icon > img')).toMatchObject({
      width: 'calc(var(--spacing) * 4)',
      height: 'calc(var(--spacing) * 4)',
    });
  });
});

describe('total ao lado do minigráfico', () => {
  it('12 px depois do gráfico, 13 px em fg-muted, sem quebrar', () => {
    expect(sparkline('.withTotal')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 3)',
    });
    expect(sparkline('.total')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'white-space': 'nowrap',
    });
  });
});

describe('vazio inicial da lista', () => {
  it('cartão surface com borda e raio 10, como a caixa da tabela', () => {
    expect(page('.empty')).toMatchObject({
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      'background-color': 'var(--zen-surface)',
    });
  });
});

describe('colunas da tabela de sites', () => {
  it('até 1024 o nome e o domínio dividem o espaço; a partir daí o nome fica com o dobro', () => {
    const css = stripCssComments(readSource(FILES.table));
    expect(css).toMatch(/\.table\s*{\s*--websites-name-track: 1fr;/);
    expect(css).toMatch(
      /@media \(min-width: 1024px\)\s*{\s*\.table\s*{\s*--websites-name-track: 2fr;/,
    );
    expect(readSource('src/app/(main)/websites/WebsitesTable.tsx')).toContain(
      'width="var(--websites-name-track)"',
    );
  });
});
