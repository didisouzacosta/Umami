import { expect, test } from 'vitest';
import { getBarWidth } from './list-bar';

test('a barra tem a largura da porcentagem', () => {
  expect(getBarWidth(62)).toBe('62%');
  expect(getBarWidth(0.4)).toBe('0.4%');
});

test('a barra nunca passa da linha nem fica negativa', () => {
  expect(getBarWidth(130)).toBe('100%');
  expect(getBarWidth(-5)).toBe('0%');
});

test('sem porcentagem, não há barra', () => {
  expect(getBarWidth(undefined)).toBe('0%');
  expect(getBarWidth(Number.NaN)).toBe('0%');
});
