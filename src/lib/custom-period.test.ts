// Regras do período personalizado (E0.6.6): seleção inicial, validação, valor gravado e textos.
import { describe, expect, it } from 'vitest';
import {
  canApplyPeriod,
  getCalendarMonth,
  getDayCountLabel,
  getInitialSelection,
  getMonthLabel,
  getPeriodDays,
  getPeriodValue,
  getSelectedPeriod,
  getSelectionLabel,
  getWeekdayLabel,
  type PeriodSelection,
} from './custom-period';

const INVALID = new Date(Number.NaN);
const NOW = new Date(2026, 11, 11, 15);
const START = new Date(2026, 10, 24);
const END = new Date(2026, 11, 9, 23, 59, 59, 999);

const range = (startDate?: Date, endDate?: Date): PeriodSelection => ({
  mode: 'range',
  date: startDate,
  startDate,
  endDate,
});
const day = (date?: Date): PeriodSelection => ({ ...range(START, END), mode: 'day', date });
const plain = (text: string) => text.replace(/ /g, ' ');

describe('getInitialSelection', () => {
  it('abre em Período quando as datas são de dias diferentes', () => {
    expect(getInitialSelection(START, END, NOW)).toEqual({
      mode: 'range',
      date: START,
      startDate: START,
      endDate: END,
    });
  });

  it('abre em Apenas um dia quando o período cabe num dia', () => {
    const start = new Date(2026, 11, 4);
    expect(getInitialSelection(start, new Date(2026, 11, 4, 23, 59), NOW).mode).toBe('day');
  });

  it('sem data válida, vale hoje, em Período', () => {
    for (const date of [INVALID, undefined]) {
      expect(getInitialSelection(date, date, NOW)).toEqual({
        mode: 'range',
        date: NOW,
        startDate: NOW,
        endDate: NOW,
      });
    }
  });
});

describe('getSelectedPeriod', () => {
  it('vai do começo do primeiro dia ao fim do último', () => {
    expect(getSelectedPeriod(range(new Date(2026, 10, 24, 10), new Date(2026, 11, 9)))).toEqual({
      startDate: START,
      endDate: END,
    });
  });

  it('com um clique só, o período é aquele dia', () => {
    expect(getSelectedPeriod(range(START, undefined))).toEqual({
      startDate: START,
      endDate: new Date(2026, 10, 24, 23, 59, 59, 999),
    });
  });

  it('em Apenas um dia, ignora o intervalo', () => {
    const date = new Date(2026, 11, 4, 8);
    expect(getSelectedPeriod(day(date))).toEqual({
      startDate: new Date(2026, 11, 4),
      endDate: new Date(2026, 11, 4, 23, 59, 59, 999),
    });
  });

  it('não há período sem data, com data inválida ou com o fim antes do começo', () => {
    expect(getSelectedPeriod(range(undefined, undefined))).toBeNull();
    expect(getSelectedPeriod(range(INVALID, END))).toBeNull();
    expect(getSelectedPeriod(range(START, INVALID))).toBeNull();
    expect(getSelectedPeriod(range(END, START))).toBeNull();
    expect(getSelectedPeriod(day(undefined))).toBeNull();
    expect(getSelectedPeriod(day(INVALID))).toBeNull();
  });
});

describe('canApplyPeriod', () => {
  it('sem limites, basta o período ser válido', () => {
    expect(canApplyPeriod(range(START, END))).toBe(true);
    expect(canApplyPeriod(range(END, START))).toBe(false);
    expect(canApplyPeriod(day(INVALID))).toBe(false);
  });

  it('os limites contam o dia inteiro', () => {
    const limits = { minDate: new Date(2026, 10, 24, 18), maxDate: new Date(2026, 11, 9, 6) };
    expect(canApplyPeriod(range(START, END), limits)).toBe(true);
    expect(canApplyPeriod(range(new Date(2026, 10, 23), END), limits)).toBe(false);
    expect(canApplyPeriod(range(START, new Date(2026, 11, 10)), limits)).toBe(false);
    expect(canApplyPeriod(day(new Date(2026, 11, 9)), limits)).toBe(true);
    expect(canApplyPeriod(day(new Date(2026, 11, 10)), limits)).toBe(false);
    expect(canApplyPeriod(day(new Date(2026, 10, 23)), limits)).toBe(false);
  });
});

describe('getPeriodValue', () => {
  it('grava range:início:fim, em milissegundos', () => {
    expect(getPeriodValue(range(START, END))).toBe(`range:${START.getTime()}:${END.getTime()}`);
    expect(getPeriodValue(range(START, undefined))).toBe(
      `range:${START.getTime()}:${new Date(2026, 10, 24, 23, 59, 59, 999).getTime()}`,
    );
  });

  it('sem período, não há valor, e nunca sai NaN', () => {
    expect(getPeriodValue(range(INVALID, INVALID))).toBeUndefined();
  });
});

describe('getPeriodDays', () => {
  it('conta o primeiro e o último dia', () => {
    expect(getPeriodDays(START, END)).toBe(16);
    expect(getPeriodDays(new Date(2026, 11, 4), new Date(2026, 11, 4, 23, 59))).toBe(1);
  });

  it('o horário de verão não muda a conta', () => {
    expect(getPeriodDays(new Date(2026, 2, 1), new Date(2026, 2, 31, 23, 59))).toBe(31);
    expect(getPeriodDays(new Date(2026, 9, 1), new Date(2026, 10, 30, 23, 59))).toBe(61);
  });
});

describe('getCalendarMonth', () => {
  it('com dois meses, o último é o do fim do período; com um, é ele', () => {
    expect(getCalendarMonth(END, NOW, 2)).toEqual(new Date(2026, 10, 1));
    expect(getCalendarMonth(END, NOW, 1)).toEqual(new Date(2026, 11, 1));
  });

  it('período que termina no futuro abre no mês de hoje', () => {
    expect(getCalendarMonth(new Date(2027, 4, 31), NOW, 2)).toEqual(new Date(2026, 10, 1));
  });

  it('sem data válida, abre no mês de hoje', () => {
    expect(getCalendarMonth(undefined, NOW, 1)).toEqual(new Date(2026, 11, 1));
    expect(getCalendarMonth(INVALID, NOW, 1)).toEqual(new Date(2026, 11, 1));
  });
});

describe('textos', () => {
  it('mês e ano seguem o idioma, com inicial maiúscula', () => {
    expect(getMonthLabel(NOW, 'pt-BR')).toBe('Dezembro de 2026');
    expect(getMonthLabel(NOW, 'en-US')).toBe('December 2026');
    expect(getMonthLabel(NOW, 'ja-JP')).toBe('2026年12月');
    expect(getMonthLabel(NOW, 'ar-SA')).toBe('ديسمبر 2026');
  });

  it('o georgiano não tem inicial maiúscula', () => {
    expect(getMonthLabel(NOW, 'ka-GE')).toMatch(/^დეკ/);
  });

  it('dia da semana com uma letra, no idioma', () => {
    const sunday = new Date(2026, 11, 13);
    expect(getWeekdayLabel(sunday, 'pt-BR')).toBe('D');
    expect(getWeekdayLabel(sunday, 'en-US')).toBe('S');
  });

  it('o resumo mostra as duas datas inteiras, e só quebra depois do traço', () => {
    const label = getSelectionLabel(START, END, 'pt-BR');
    expect(plain(label)).toBe('24 de nov. de 2026 – 9 de dez. de 2026');
    expect(label.split(' ')).toHaveLength(2);
    expect(plain(getSelectionLabel(START, END, 'en-US'))).toBe('Nov 24, 2026 – Dec 9, 2026');
  });

  it('num dia só, o resumo é a data', () => {
    expect(plain(getSelectionLabel(START, new Date(2026, 10, 24, 23, 59), 'pt-BR'))).toBe(
      '24 de nov. de 2026',
    );
  });

  it('o número de dias tem o plural do idioma', () => {
    expect(plain(getDayCountLabel(1, 'pt-BR'))).toBe('1 dia');
    expect(plain(getDayCountLabel(16, 'pt-BR'))).toBe('16 dias');
    expect(plain(getDayCountLabel(1, 'en-US'))).toBe('1 day');
    expect(plain(getDayCountLabel(3, 'ar-SA'))).toBe('3 أيام');
    expect(plain(getDayCountLabel(5, 'ru-RU'))).toBe('5 дней');
  });
});
