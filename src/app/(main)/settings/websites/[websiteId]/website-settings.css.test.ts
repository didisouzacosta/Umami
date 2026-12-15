// Moldura das configurações do site (E3.2.1), conferida contra a L7.2 (`l7-2-configuracoes-desligado`).
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const PAGE = 'src/app/(main)/settings/websites/[websiteId]/WebsiteSettingsPage.module.css';
const ICON = 'src/components/ds/SiteIcon.module.css';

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
const page = load(PAGE);
const icon = load(ICON);
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(PAGE));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('coluna', () => {
  it('768 à esquerda (sem centralizar), 24 entre o cabeçalho e os cartões', () => {
    expect(page('.page')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: S(6),
      width: '100%',
      'max-width': 'var(--ds-layout-form)',
      'min-width': '0',
    });
    expect(page('.page')['margin-inline']).toBeUndefined();
  });
});

describe('cabeçalho', () => {
  it('ícone e textos na mesma linha, 12 entre eles, centralizados', () => {
    expect(page('.header')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: S(3),
      'min-width': '0',
    });
    expect(page('.identity')).toMatchObject({ display: 'grid', 'min-width': '0' });
  });

  it('nome em heading-xl, fg, quebrando em vez de cortar', () => {
    expect(page('.name')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-xl)',
      'line-height': 'var(--ds-text-heading-xl--line-height)',
      'font-weight': 'var(--ds-text-heading-xl--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-xl--letter-spacing)',
      'overflow-wrap': 'anywhere',
    });
  });

  it('o nome é link para o painel: herda a cor e ganha hover em accent', () => {
    expect(page('.link')).toMatchObject({ color: 'inherit', 'text-decoration': 'none' });
    expect(page('.link:hover')).toMatchObject({ color: 'var(--ds-accent-text)' });
  });

  it('domínio em body, fg-muted, quebrando em vez de cortar', () => {
    expect(page('.domain')).toMatchObject({
      margin: '0',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'overflow-wrap': 'anywhere',
    });
  });
});

describe('ícone do cabeçalho (SiteIcon xlarge)', () => {
  it('40 px, raio 8, inicial em heading-m', () => {
    expect(icon('.xlarge')).toMatchObject({
      width: S(10),
      height: S(10),
      'border-radius': 'var(--radius-lg)',
      'font-size': 'var(--ds-text-heading-m)',
    });
  });

  it('favicon de 24 px', () => {
    expect(icon('.xlarge > img')).toMatchObject({ width: S(6), height: S(6) });
  });
});
