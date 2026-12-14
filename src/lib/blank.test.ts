import { expect, test } from 'vitest';
import { isBlank } from './blank';

test('sem valor: nulo, indefinido, falso de uma condição e texto vazio', () => {
  for (const value of [null, undefined, false, '']) {
    expect(isBlank(value)).toBe(true);
  }
});

test('zero é um valor', () => {
  expect(isBlank(0)).toBe(false);
  expect(isBlank('0')).toBe(false);
});
