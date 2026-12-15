// Tela de carregamento (E2.3.2, UMR-189), conferida contra o quadro L6.3 · Carregando
// (design/l6-autenticacao/l6-3-carregando-*): a marca e o spinner no centro, em qualquer largura.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/components/ds/LoadingScreen.module.css';
const COMPONENT = 'src/components/ds/LoadingScreen.tsx';
const THEME = 'src/app/theme.css';

const css = stripCssComments(readSource(CSS));
const rules = parseCssRules(css);
const rule = (selector: string) =>
  Object.assign({}, ...rules.filter(r => r.selector === selector).map(r => r.declarations));

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('tela', () => {
  it('ocupa a altura visível sobre o canvas, com marca e spinner centralizados e 24 px entre eles', () => {
    expect(rule('.screen')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'center',
      'justify-content': 'center',
      gap: 'calc(var(--spacing) * 6)',
      'min-height': '100dvh',
      'background-color': 'var(--ds-canvas)',
    });
  });

  it('marca igual à da moldura: logo de 24 px e "umami" em heading-l', () => {
    expect(rule('.brand')).toMatchObject({
      display: 'flex',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 2)',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-l)',
      'line-height': 'var(--ds-text-heading-l--line-height)',
      'font-weight': 'var(--ds-text-heading-l--font-weight)',
      'letter-spacing': 'var(--ds-text-heading-l--letter-spacing)',
    });
    expect(rule('.logo')).toMatchObject({ width: 'calc(var(--spacing) * 6)', height: 'auto' });
  });

  it('spinner de 20 px em accent: arco sem trilho, ponta redonda, girando', () => {
    expect(rule('.spinner')).toMatchObject({
      width: 'calc(var(--spacing) * 5)',
      height: 'calc(var(--spacing) * 5)',
      color: 'var(--zen-primary)',
    });
    expect(rule('.arc')).toMatchObject({
      fill: 'none',
      stroke: 'currentColor',
      'stroke-linecap': 'round',
    });
  });

  it('o spinner continua girando com prefers-reduced-motion (exceção do animate-spin no tema)', () => {
    const component = readSource(COMPONENT);
    expect(component).toMatch(/className=\{`\$\{styles\.spinner\} animate-spin`\}/);
    expect(stripCssComments(readSource(THEME))).toContain(':not(.animate-spin)');
  });
});

describe('componente', () => {
  const component = readSource(COMPONENT);

  it('anuncia "Carregando" pelo i18n, na hora e sem atraso', () => {
    expect(component).toContain('role="status"');
    expect(component).toContain('t(labels.loading)');
    expect(component).not.toMatch(/setTimeout|delay/);
  });

  it('a marca não passa por tradução e o desenho fica fora do leitor de tela', () => {
    expect(component).toMatch(/<Logo[^>]*aria-hidden="true"/);
    expect(component).toContain('umami');
    expect(component).toMatch(/<svg[^>]*aria-hidden="true"/);
  });
});

describe('telas de transição', () => {
  const SCREENS = {
    raiz: 'src/app/page.tsx',
    logout: 'src/app/logout/LogoutPage.tsx',
    sso: 'src/app/sso/SSOPage.tsx',
    login: 'src/app/login/LoginPage.tsx',
    app: 'src/app/(main)/App.tsx',
  };

  it.each(Object.entries(SCREENS))('%s usa a tela de carregamento', (_, path) => {
    const source = readSource(path);
    expect(source).toContain("import { LoadingScreen } from '@/components/ds/LoadingScreen';");
    expect(source).toContain('<LoadingScreen />');
    expect(source).not.toContain('<Loading placement="absolute" />');
  });

  it('a raiz passa à regra de destino o modo nuvem, o token e o último time', () => {
    const root = readSource(SCREENS.raiz);
    expect(root).toContain('cloudMode: !!process.env.cloudMode');
    expect(root).toContain('hasToken: !!getClientAuthToken()');
    expect(root).toContain('lastTeam: getItem(LAST_TEAM_CONFIG)');
  });

  it('o SSO sem url ou sem token volta à raiz, em vez de girar para sempre', () => {
    expect(readSource(SCREENS.sso)).toMatch(
      /if \(!url \|\| !token\) \{\s*router\.push\('\/'\);\s*return;\s*\}/,
    );
  });

  it('a raiz e o logout não devolvem mais null enquanto esperam', () => {
    expect(readSource(SCREENS.raiz)).not.toContain('return null;');
    expect(readSource(SCREENS.logout)).not.toContain('return null;');
  });

  it('no app, só o carregando do login e do time vira a tela; o resto fica', () => {
    expect(readSource(SCREENS.app)).toMatch(
      /\(teamId && isTeamLoading\)\) \{\s*return <LoadingScreen \/>;/,
    );
  });
});
