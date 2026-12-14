import { afterEach, describe, expect, test } from 'vitest';
import { getDateLocale, setHour12 } from './lang';
import {
  formatHour,
  formatWeeklyCell,
  getWeekdayOrder,
  getWeeklyLevel,
  getWeeklyMax,
} from './weekly-traffic';

describe('getWeeklyLevel', () => {
  test('sem visitas fica no nível 0', () => {
    expect(getWeeklyLevel(0, 100)).toBe(0);
    expect(getWeeklyLevel(0, 0)).toBe(0);
  });

  test('qualquer visita já sai do nível 0', () => {
    expect(getWeeklyLevel(1, 10000)).toBe(1);
  });

  test('cinco faixas iguais até o maior valor', () => {
    expect([20, 21, 40, 41, 60, 61, 80, 81, 100].map(value => getWeeklyLevel(value, 100))).toEqual([
      1, 2, 2, 3, 3, 4, 4, 5, 5,
    ]);
  });

  test('não passa do nível 5 nem quebra com valor inválido', () => {
    expect(getWeeklyLevel(150, 100)).toBe(5);
    expect(getWeeklyLevel(undefined, 100)).toBe(0);
    expect(getWeeklyLevel(5, 0)).toBe(0);
  });
});

describe('getWeeklyMax', () => {
  test('é o maior valor de todos os dias', () => {
    expect(
      getWeeklyMax([
        [1, 9],
        [4, 2],
      ]),
    ).toBe(9);
    expect(getWeeklyMax([])).toBe(0);
    expect(getWeeklyMax(undefined)).toBe(0);
  });
});

describe('getWeekdayOrder', () => {
  test('a semana começa no dia do idioma', () => {
    expect(getWeekdayOrder(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(getWeekdayOrder(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(getWeekdayOrder(6)).toEqual([6, 0, 1, 2, 3, 4, 5]);
    expect(getWeekdayOrder(undefined)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe('formatHour', () => {
  afterEach(() => setHour12(undefined));

  const hours = (locale: string) => [0, 9, 14].map(hour => formatHour(hour, getDateLocale(locale)));

  test('segue o idioma', () => {
    expect(hours('pt-BR')).toEqual(['0h', '9h', '14h']);
    expect(hours('en-US')).toEqual(['12am', '9am', '2pm']);
  });

  test('a preferência de 12 ou 24 horas vence o idioma', () => {
    setHour12(false);
    expect(hours('en-US')).toEqual(['0h', '9h', '14h']);

    setHour12(true);
    expect(hours('pt-BR')[2]).toMatch(/^2\s?\D/);
  });
});

describe('formatWeeklyCell', () => {
  test('o dia por extenso, com maiúscula, e a hora', () => {
    expect(formatWeeklyCell(2, 14, getDateLocale('pt-BR'))).toBe('Terça-feira · 14h');
    expect(formatWeeklyCell(0, 0, getDateLocale('en-US'))).toBe('Sunday · 12am');
  });
});
