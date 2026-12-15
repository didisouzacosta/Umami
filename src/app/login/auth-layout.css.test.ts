// Moldura de autenticação (E2.1.2, UMR-166), conferida contra a L6 (design/l6-autenticacao/ e o README):
// tela dividida a partir de 1024 px, cartão de 400 px no tablet e cartão com 16 px de margem no celular.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const LAYOUT_CSS = 'src/app/login/AuthLayout.module.css';
const LAYOUT = 'src/app/login/AuthLayout.tsx';
const PAGE = 'src/app/login/LoginPage.tsx';
const FORM = 'src/app/login/LoginForm.tsx';
const ICONS = 'src/components/icons.ts';
const THEME = 'src/app/theme.css';

const css = stripCssComments(readSource(LAYOUT_CSS));

/** O CSS fora dos blocos `@media`. */
const base = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');

/** O conteúdo do bloco `@media` com esta condição. */
function media(condition: string) {
  const escaped = condition.replace(/[()]/g, m => `\\${m}`).replace(/\s+/g, '\\s*');
  const match = css.match(
    new RegExp(`@media\\s*${escaped}\\s*\\{((?:[^{}]*\\{[^{}]*\\})*[^{}]*)\\}`),
  );
  return match?.[1] ?? '';
}

const ruleIn = (source: string) => (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(source)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );

const rule = ruleIn(base);
const tablet = ruleIn(media('(min-width: 768px)'));
const desktop = ruleIn(media('(min-width: 1024px)'));
const phone = media('(max-width: 767px)');

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

it('raio 16 do cartão é um token da escala de raios', () => {
  const theme = stripCssComments(readSource(THEME));
  expect(theme).toMatch(/--ds-radius-auth-card:\s*1rem;/);
});

describe('celular (até 767 px)', () => {
  it('a tela tem pelo menos a altura visível e rola, para o campo em foco ficar à vista', () => {
    expect(rule('.page')).toMatchObject({
      'min-height': '100dvh',
      padding: 'calc(var(--spacing) * 4)',
      'background-color': 'var(--ds-canvas)',
    });
  });

  it('marca e cartão centralizados, com 24 px entre eles, sem cortar quando não cabe', () => {
    expect(rule('.main')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 6)',
      margin: 'auto',
      width: '100%',
    });
  });

  it('o painel some abaixo de 1024 px', () => {
    expect(rule('.panel')).toMatchObject({ display: 'none' });
  });

  it('marca: logo de 24 px e "umami" em heading-l, centralizados', () => {
    expect(rule('.brand')).toMatchObject({
      display: 'flex',
      'justify-content': 'center',
      gap: 'calc(var(--spacing) * 2)',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-l)',
      'line-height': 'var(--ds-text-heading-l--line-height)',
      'font-weight': 'var(--ds-text-heading-l--font-weight)',
    });
    expect(rule('.logo')).toMatchObject({ width: 'calc(var(--spacing) * 6)' });
  });

  it('cartão: surface, borda, raio 16 e recuo 24 (a borda fica dentro dele); não recorta o anel de foco', () => {
    expect(rule('.card')).toMatchObject({
      padding: 'calc(var(--spacing) * 6 - 1px)',
      'background-color': 'var(--zen-surface)',
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-auth-card)',
      'corner-shape': 'var(--ds-corner-shape)',
    });
    expect(rule('.card').overflow).toBeUndefined();
  });

  it('campos e botões com 44 px de altura, para o toque', () => {
    const rules = parseCssRules(phone);
    const sized = rules.find(r => r.declarations.height === 'calc(var(--spacing) * 11)');
    expect(sized?.selector).toMatch(/\[data-slot=['"]input-group['"]\]/);
    expect(sized?.selector).toContain('button');
  });
});

describe('tablet (768 px ou mais)', () => {
  it('cartão de 400 px com recuo de 32', () => {
    expect(tablet('.main')).toMatchObject({ 'max-width': 'calc(var(--spacing) * 100)' });
    expect(tablet('.card')).toMatchObject({ padding: 'calc(var(--spacing) * 8 - 1px)' });
  });
});

describe('desktop (1024 px ou mais)', () => {
  it('tela dividida em duas metades iguais, com 16 px de recuo e de vão, sobre o surface', () => {
    expect(desktop('.page')).toMatchObject({
      display: 'grid',
      'grid-template-columns': 'repeat(2, minmax(0, 1fr))',
      gap: 'calc(var(--spacing) * 4)',
      'background-color': 'var(--zen-surface)',
    });
  });

  it('o painel aparece e ocupa a altura da coluna', () => {
    expect(desktop('.panel')).toMatchObject({ display: 'flex' });
  });

  it('formulário de 360 px, centralizado, sem marca e sem cartão', () => {
    expect(desktop('.main')).toMatchObject({ 'max-width': 'calc(var(--spacing) * 90)' });
    expect(desktop('.brand')).toMatchObject({ display: 'none' });
    expect(desktop('.card')).toMatchObject({
      padding: '0',
      border: 'none',
      'background-color': 'transparent',
    });
  });
});

describe('cabeçalho e conteúdo', () => {
  it('ícone de 40 px num círculo accent-subtle, na cor do accent', () => {
    expect(rule('.icon')).toMatchObject({
      width: 'calc(var(--spacing) * 10)',
      height: 'calc(var(--spacing) * 10)',
      'border-radius': '50%',
      'background-color': 'var(--ds-accent-subtle)',
      color: 'var(--ds-accent-text)',
    });
  });

  it('título em heading-l e descrição em body muted, centralizados e com quebra equilibrada', () => {
    expect(rule('.header')).toMatchObject({ 'text-align': 'center' });
    expect(rule('.title')).toMatchObject({
      'font-size': 'var(--ds-text-heading-l)',
      'line-height': 'var(--ds-text-heading-l--line-height)',
      'font-weight': 'var(--ds-text-heading-l--font-weight)',
    });
    expect(rule('.description')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'text-wrap': 'balance',
    });
  });

  it('nota (a validade do link) em body-s muted, centralizada', () => {
    expect(rule('.note')).toMatchObject({
      'text-align': 'center',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
      'text-wrap': 'balance',
    });
  });

  it('o título recebe o foco sem desenhar o anel (só para o leitor de tela anunciar)', () => {
    expect(rule('.title:focus')).toMatchObject({ outline: 'none' });
  });
});

describe('componentes', () => {
  const layout = readSource(LAYOUT);
  const page = readSource(PAGE);
  const form = readSource(FORM);

  it('a moldura usa o painel animado e a marca não passa por tradução', () => {
    expect(layout).toContain('<AuthPanel className={styles.panel}');
    expect(layout).toMatch(/<Logo[^>]*aria-hidden="true"/);
    expect(layout).toContain('umami');
  });

  it('o título pode receber o foco por código, ao trocar de tela', () => {
    expect(layout).toContain('tabIndex={-1}');
  });

  it('o wrapper do login (login, link mágico e 2FA) usa a moldura e a tela de carregamento da L6.3', () => {
    expect(page).toContain('<AuthLayout>');
    expect(page).toContain('<LoadingScreen />');
    expect(page).not.toContain('<Loading placement="absolute" />');
  });

  it('login: título "Entrar no Umami", erro do DS anunciado e os data-test de sempre', () => {
    expect(form).toContain('magicLinkMessages.signInTitle');
    expect(form).toMatch(/<Alert[^>]*variant="error"[^>]*role="alert"/s);
    expect(form).toContain('data-test="input-email"');
    expect(form).toContain('data-test="button-submit"');
    expect(form).not.toContain('LOGIN_CONTENT_WIDTH');
  });

  it('"Confira seu e-mail" tem o ícone de envelope e leva o foco ao título', () => {
    expect(form).toMatch(/icon=\{<Mail/);
    expect(form).toMatch(/<AuthHeader[^>]*focusOnMount/s);
    expect(form).toContain('<AuthNote>');
    expect(readSource(ICONS)).toMatch(/^\s+Mail,$/m);
  });
});
