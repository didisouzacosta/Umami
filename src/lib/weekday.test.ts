import { enUS, ptBR } from 'date-fns/locale';
import { describe, expect, it } from 'vitest';
import { formatWeekday } from './weekday';

const monday = new Date(2026, 11, 14);

describe('formatWeekday', () => {
  it('usa a abreviação do idioma', () => {
    expect(formatWeekday(monday, enUS)).toBe('Mon');
  });

  it('usa a forma curta quando a abreviação é a palavra inteira', () => {
    expect(formatWeekday(monday, ptBR)).toBe('seg');
  });
});
