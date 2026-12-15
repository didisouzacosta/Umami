// Menu de troca de time (E1.2.3, UMR-180), conferido contra a L5.2.
import { expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const MENU = 'src/components/shell/TeamMenu.module.css';
const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(MENU))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );

it('só usa tokens: nenhuma cor solta nem opacidade', () => {
  const css = stripCssComments(readSource(MENU));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(|opacity/i);
});

it('o menu tem 280 de largura', () => {
  expect(rule('.menu')).toMatchObject({ width: 'calc(var(--spacing) * 70)' });
});

it('o time com pagamento em atraso fica em fg-subtle, ícone e texto', () => {
  expect(rule('.dimmed')).toMatchObject({ color: 'var(--ds-fg-subtle)' });
});

it('o TeamsButton não tem mais opacidade nem texto fixo', () => {
  const code = readSource('src/components/input/TeamsButton.tsx');
  expect(code).not.toMatch(/opacity/);
  expect(code).not.toMatch(/Manage teams/);
  expect(code).toContain('labels.manageTeams');
});
