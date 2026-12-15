// Os 6 dígitos do 2FA (E1.3.1), conforme a L5.3 e a L6.3: caixas de 44 × 52, vazias, com o dígito
// em heading-l. Lê o código: o projeto não tem teste de interface novo.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const SOURCE = 'src/components/common/OtpInput.tsx';
const CSS = 'src/components/common/OtpInput.module.css';

const rule = (selector: string) =>
  parseCssRules(readSource(CSS)).find(item => item.selector === selector)?.declarations ?? {};

it('caixas de 44 × 52, com o dígito em heading-l no centro', () => {
  expect(rule('.cell')).toMatchObject({ flex: '0 1 calc(var(--spacing) * 11)' });
  expect(rule('.digit')).toMatchObject({ width: '100%', height: 'calc(var(--spacing) * 13)' });
  expect(rule('.digit input')).toMatchObject({
    'font-size': 'var(--ds-text-heading-l)',
    'text-align': 'center',
  });
});

it('vazias: sem o "0" de exemplo e sem largura solta no código', () => {
  const source = readSource(SOURCE);
  expect(source).not.toContain('placeholder=');
  expect(source).not.toContain('style={{');
  expect(source).toContain('className={styles.digit}');
});

// Em telas de menos de 336 px, as 6 caixas de 44 não cabem: elas encolhem em vez de cortar.
it('as caixas encolhem quando não cabem', () => {
  expect(rule('.cell')['min-width']).toBe('0');
  expect(readSource(SOURCE)).toContain('className={styles.cell}');
});

it('só tokens', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css).not.toMatch(/\b\d+(?:\.\d+)?(?:px|rem|vw)\b(?! solid|\))/);
});

// E2.2.1 (UMR-186): o estado Erro do "Campo de código" (L6) e os rótulos das caixas no i18n.
const MESSAGES = 'src/components/messages.ts';
const LOCALES = 'public/intl/messages';
const CONTROLS = 'src/app/controls.css';

it('a prop invalid liga o aria-invalid de cada caixa; sem ela, nada', () => {
  const source = readSource(SOURCE);
  expect(source).toMatch(/\binvalid\?: boolean;/);
  // `|| undefined`: sem a prop, o atributo nem aparece (os modais não mudam).
  expect(source).toContain('aria-invalid={invalid || undefined}');
});

it('o rótulo de cada caixa vem do i18n, sem texto fixo', () => {
  const source = readSource(SOURCE);
  expect(source).toContain('aria-label={t(labels.twoFactorDigit, { n: i + 1 })}');
  expect(source).not.toMatch(/aria-label=\{`|aria-label="/);
  expect(source).not.toContain('Digit ');
  expect(readSource(MESSAGES)).toContain("twoFactorDigit: 'label.two-factor-digit',");
});

it('a chave label.two-factor-digit existe nos 54 idiomas, com {n}', () => {
  const files = readdirSync(join(process.cwd(), LOCALES)).filter(name => name.endsWith('.json'));
  expect(files).toHaveLength(54);
  for (const name of files) {
    const { label } = JSON.parse(readSource(`${LOCALES}/${name}`));
    expect(label['two-factor-digit'], name).toContain('{n}');
  }
  expect(JSON.parse(readSource(`${LOCALES}/en-US.json`)).label['two-factor-digit']).toBe(
    'Digit {n}',
  );
  expect(JSON.parse(readSource(`${LOCALES}/pt-BR.json`)).label['two-factor-digit']).toBe(
    'Dígito {n}',
  );
});

// A caixa é o input-group do TextField: com o aria-invalid no input, a borda vira a de erro, por token.
it('o estado de erro pinta a borda só com token', () => {
  const invalid = parseCssRules(readSource(CONTROLS)).find(
    item =>
      item.selector.includes('[data-slot="input-group"]') &&
      item.selector.includes(':has([aria-invalid="true"])'),
  );
  expect(invalid?.declarations).toMatchObject({ 'border-color': 'var(--zen-status-error)' });
  // Nenhuma regra própria de erro com cor solta no CSS do componente.
  expect(stripCssComments(readSource(CSS))).not.toMatch(/border-color:\s*(?!var\()/);
});
