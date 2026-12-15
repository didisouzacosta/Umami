// 2FA na moldura (pedido do Adriano, 2026-12-15): título, textos e caixas do código centralizados, como
// na L6.3. Os textos e o resto do visual mudam na E2.2.
import { expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const PAGE = 'src/app/login/two-factor/LoginTwoFactorPage.tsx';
const CSS = 'src/app/login/two-factor/LoginTwoFactorPage.module.css';

const source = readSource(PAGE);
const css = stripCssComments(readSource(CSS));
const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );

it('título e descrição no cabeçalho de autenticação, centralizados', () => {
  expect(source).toMatch(/<AuthHeader[\s\S]*?title=\{t\(labels\.twoFactorLogin\)\}/);
  expect(source).toContain('description={t(messages.twoFactorLoginDescription)}');
});

it('textos e rótulos centralizados', () => {
  expect(source).toContain('className={styles.content}');
  expect(rule('.content')).toMatchObject({ 'text-align': 'center' });
  const label = parseCssRules(css).find(r => r.selector.includes('data-slot'));
  expect(label?.selector).toMatch(/\[data-slot=['"]label['"]\]/);
  expect(label?.declarations['justify-content']).toBe('center');
});

it('o que se digita nas caixas fica no centro, inclusive no código de reserva', () => {
  const input = parseCssRules(css).find(r => /\.content :global\(input\)/.test(r.selector));
  expect(input?.declarations['text-align']).toBe('center');
});

it('as seis caixas do código centralizadas', () => {
  expect(source).toMatch(/<div className=\{styles\.code\}>\s*<OtpInput/);
  expect(rule('.code')).toMatchObject({ display: 'flex', 'justify-content': 'center' });
});

it('só tokens: nenhuma cor solta', () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});
