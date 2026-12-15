// Sidebar, item de navegação e cabeçalho de grupo (E1.1.2), conferidos contra a L5.2.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const SIDEBAR = 'src/components/shell/Sidebar.module.css';
const THEME = 'src/app/theme.css';

const rule = (path: string, selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(path))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(SIDEBAR));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

it('tokens: sidebar de 240 e recolhida de 64', () => {
  const root = rule(THEME, ':root');
  expect(root['--ds-layout-drawer']).toBe('18rem');
  expect(root['--ds-layout-sidebar']).toBe('15rem');
  expect(root['--ds-layout-sidebar-collapsed']).toBe('4rem');
});

describe('sidebar', () => {
  it('240 de largura, fundo sidebar, borda à direita, recuo 16 e 24 entre topo, lista e rodapé', () => {
    expect(rule(SIDEBAR, '.sidebar')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: S(6),
      'box-sizing': 'border-box',
      width: 'var(--ds-layout-sidebar)',
      height: '100%',
      padding: S(4),
      background: 'var(--ds-sidebar)',
      'border-inline-end': '1px solid var(--zen-border)',
    });
  });

  it('recolhida: 64 de largura e recuo 12, tudo no centro', () => {
    expect(rule(SIDEBAR, '.sidebar[data-collapsed]')).toMatchObject({
      width: 'var(--ds-layout-sidebar-collapsed)',
      padding: S(3),
      'align-items': 'center',
    });
  });

  it('topo de 36: a marca com 8 de recuo e o botão de recolher na ponta', () => {
    expect(rule(SIDEBAR, '.top')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      height: S(9),
      'padding-inline-start': S(2),
    });
    expect(rule(SIDEBAR, '.brand')).toMatchObject({
      gap: S(2),
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-m)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
    });
  });

  it('recolhida: a marca em cima do botão, 12 entre eles', () => {
    expect(rule(SIDEBAR, '.sidebar[data-collapsed] .top')).toMatchObject({
      'flex-direction': 'column',
      gap: S(3),
      height: 'auto',
      'padding-inline-start': '0',
    });
  });

  it('lista rolando por dentro, 16 entre os grupos e 2 entre os itens', () => {
    expect(rule(SIDEBAR, '.nav')).toMatchObject({ flex: '1', 'min-height': '0' });
    expect(rule(SIDEBAR, '.groups')).toMatchObject({ gap: S(4) });
    expect(rule(SIDEBAR, '.group')).toMatchObject({ gap: S(0.5) });
  });

  it('rodapé fixo', () => {
    expect(rule(SIDEBAR, '.footer')).toMatchObject({ 'flex-shrink': '0' });
  });
});

describe('item de navegação', () => {
  it('padrão: 36 de altura, recuo 12, 12 entre ícone e rótulo, body em fg-muted', () => {
    expect(rule(SIDEBAR, '.item')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: S(3),
      height: S(9),
      'padding-inline': S(3),
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body)',
      'line-height': 'var(--ds-text-body--line-height)',
      'text-decoration': 'none',
    });
  });

  it('hover: fundo subtle e texto fg', () => {
    expect(rule(SIDEBAR, '.item:hover')).toMatchObject({
      background: 'var(--zen-interactive-bg)',
      color: 'var(--zen-fg)',
    });
  });

  it('ativo (aria-current): accent-subtle, accent-text e SemiBold', () => {
    expect(rule(SIDEBAR, '.item[aria-current="page"]')).toMatchObject({
      background: 'var(--ds-accent-subtle)',
      color: 'var(--ds-accent-text)',
      'font-weight': 'var(--ds-text-heading-s--font-weight)',
    });
  });

  it('recolhido: 40 × 36, só o ícone no centro', () => {
    expect(rule(SIDEBAR, '.sidebar[data-collapsed] .item')).toMatchObject({
      width: S(10),
      'justify-content': 'center',
      'padding-inline': '0',
    });
  });

  it('foco visível com o anel do zen', () => {
    expect(rule(SIDEBAR, '.item:focus-visible')).toMatchObject({
      outline: '2px solid var(--zen-focus-ring)',
    });
  });
});

describe('cabeçalho de grupo', () => {
  it('overline em fg-subtle, 28 de altura, recuo 12 e 8', () => {
    expect(rule(SIDEBAR, '.groupHeader')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      height: S(7),
      'padding-inline': `${S(3)} ${S(2)}`,
      color: 'var(--ds-fg-subtle)',
      'font-size': 'var(--ds-text-overline)',
      'font-weight': 'var(--ds-text-overline--font-weight)',
      'letter-spacing': 'var(--ds-text-overline--letter-spacing)',
      'text-transform': 'uppercase',
    });
  });
});

describe('grupo recolhível (navegação do site)', () => {
  it('o cabeçalho é um botão na largura toda, com raio e sem fundo', () => {
    expect(rule(SIDEBAR, '.groupToggle')).toMatchObject({
      width: '100%',
      border: '0',
      background: 'none',
      cursor: 'pointer',
      'border-radius': 'var(--zen-radius)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
  });

  it('hover: rótulo e chevron em fg-muted', () => {
    expect(rule(SIDEBAR, '.groupToggle:hover')).toMatchObject({ color: 'var(--zen-fg-muted)' });
  });

  it('fechado: chevron para a direita', () => {
    expect(rule(SIDEBAR, '.groupToggle[aria-expanded="false"] .chevron')).toMatchObject({
      transform: 'rotate(-90deg)',
    });
  });

  it('recolhida: a divisória fica 2 acima do primeiro item, como o vão entre itens', () => {
    expect(rule(SIDEBAR, '.divider')['margin-block-end']).toBeUndefined();
    expect(rule(SIDEBAR, '.divider')).toMatchObject({ 'flex-shrink': '0' });
  });

  it('selo "nuvem" depois do rótulo, no mesmo estilo', () => {
    expect(rule(SIDEBAR, '.badge')).toMatchObject({ 'flex-shrink': '0', color: 'inherit' });
  });
});

describe('gaveta (E1.1.5)', () => {
  it('288 pela esquerda, sem raio, fundo sidebar e borda à direita', () => {
    expect(rule(SIDEBAR, '.drawer')).toMatchObject({
      padding: '0',
      border: '0',
      'border-inline-end': '1px solid var(--zen-border)',
      'border-radius': '0',
      background: 'var(--ds-sidebar)',
    });
  });

  it('a sidebar ocupa a gaveta toda, sem a própria borda', () => {
    expect(rule(SIDEBAR, '.drawer .sidebar')).toMatchObject({
      width: '100%',
      'border-inline-end': '0',
    });
  });

  it('título só para leitor de tela', () => {
    expect(rule(SIDEBAR, '.srOnly')).toMatchObject({
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
    });
  });
});
