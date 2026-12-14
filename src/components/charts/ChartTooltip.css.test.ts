// Tooltip dos gráficos (E0.6.1), conferido contra a L4.1.
import { expect, it } from 'vitest';
import { parseCssRules, readSource } from '@/test/css-rules';

const rules = parseCssRules(readSource('src/components/charts/ChartTooltip.module.css'));
const tooltip = (selector: string) =>
  rules.find(rule => rule.selector === selector)?.declarations ?? {};

it('o cartão segue o padrão do popover: raised, borda, raio 10, recuo 8/12 e sombra', () => {
  expect(tooltip('.card')).toMatchObject({
    padding: 'calc(var(--spacing) * 2) calc(var(--spacing) * 3)',
    border: '1px solid var(--zen-border)',
    'border-radius': 'var(--ds-radius-card)',
    'corner-shape': 'var(--ds-corner-shape)',
    'background-color': 'var(--zen-surface-raised)',
    'box-shadow': 'var(--ds-shadow-overlay)',
  });
});

it('título em caption fg-muted e valor em 13 px', () => {
  expect(tooltip('.title')).toMatchObject({
    color: 'var(--zen-fg-muted)',
    'font-size': 'var(--ds-text-caption)',
  });
  expect(tooltip('.row')).toMatchObject({
    color: 'var(--zen-fg)',
    'font-size': 'var(--ds-text-body-s)',
  });
});

it('um nome longo quebra linha em vez de passar do cartão', () => {
  expect(tooltip('.card')['overflow-wrap']).toBe('anywhere');
});

it('segue o cursor a 12 px: os 10 do zen e mais 2', () => {
  expect(tooltip('.floating')).toMatchObject({
    padding: '0 0 calc(var(--spacing) * 0.5)',
    'background-color': 'transparent',
  });
});
