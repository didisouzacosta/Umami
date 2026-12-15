// Os 6 dígitos do 2FA (E1.3.1), conforme a L5.3 e a L6.3: caixas de 44 × 52, vazias, com o dígito
// em heading-l. Lê o código: o projeto não tem teste de interface novo.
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
