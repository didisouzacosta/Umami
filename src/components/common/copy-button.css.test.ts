// Botão de copiar: o "Copiado" em `success` (UMI-56, quadro "L12 · Componentes de conexões").
import { expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const css = stripCssComments(readSource('src/components/common/CopyButton.module.css'));

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

it('com tone="success", o check do copiado fica em success', () => {
  const success = Object.assign(
    {},
    ...parseCssRules(css)
      .filter(r => r.selector === '.success')
      .map(r => r.declarations),
  );
  expect(success).toMatchObject({ color: 'var(--zen-status-success)' });
});
