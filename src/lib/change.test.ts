import { expect, test } from 'vitest';
import { getChange } from './change';

test('a seta diz o sentido e o tom diz se é bom', () => {
  expect(getChange(12)).toEqual({ direction: 'up', tone: 'positive' });
  expect(getChange(-8)).toEqual({ direction: 'down', tone: 'negative' });
});

test('quando menos é melhor, o tom inverte e a seta não', () => {
  expect(getChange(5, true)).toEqual({ direction: 'up', tone: 'negative' });
  expect(getChange(-2, true)).toEqual({ direction: 'down', tone: 'positive' });
});

test.each([0, -0, Number.NaN, undefined])('sem variação (%s) é neutro nos dois casos', value => {
  expect(getChange(value)).toEqual({ direction: 'flat', tone: 'neutral' });
  expect(getChange(value, true)).toEqual({ direction: 'flat', tone: 'neutral' });
});
