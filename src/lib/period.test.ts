// Regras do seletor de período (E0.6.5): fuso, rótulo do intervalo, setas e parâmetros da URL.
import { describe, expect, it } from 'vitest';
import {
  changeMonth,
  getPeriodArrows,
  getPeriodLabel,
  getPeriodParams,
  getPeriodTimezone,
  getShiftParams,
} from './period';

const JUL = new Date('2026-07-15T12:00:00Z');
const DEC = new Date('2026-12-15T12:00:00Z');

describe('getPeriodTimezone', () => {
  it('mostra a diferença em horas, com o sinal de menos tipográfico', () => {
    expect(getPeriodTimezone('America/Sao_Paulo', DEC, DEC)).toBe('GMT−3');
    expect(getPeriodTimezone('Asia/Tokyo', DEC, DEC)).toBe('GMT+9');
    expect(getPeriodTimezone('UTC', DEC, DEC)).toBe('GMT');
  });

  it('mostra os minutos nos fusos de meia hora e de 45 minutos', () => {
    expect(getPeriodTimezone('Asia/Kolkata', DEC, DEC)).toBe('GMT+5:30');
    expect(getPeriodTimezone('Asia/Kathmandu', DEC, DEC)).toBe('GMT+5:45');
    expect(getPeriodTimezone('America/St_Johns', DEC, DEC)).toBe('GMT−3:30');
  });

  it('segue o horário de verão da data do período', () => {
    expect(getPeriodTimezone('America/New_York', JUL, DEC)).toBe('GMT−4');
    expect(getPeriodTimezone('America/New_York', DEC, DEC)).toBe('GMT−5');
  });

  it('num período que ainda não acabou, vale o horário de agora', () => {
    const endOfYear = new Date('2026-12-31T23:59:59Z');
    expect(getPeriodTimezone('America/New_York', endOfYear, JUL)).toBe('GMT−4');
  });

  it('aceita o nome antigo do fuso', () => {
    expect(getPeriodTimezone('Asia/Calcutta', DEC, DEC)).toBe('GMT+5:30');
  });

  it('fica vazio sem fuso, com fuso ou data inválidos', () => {
    expect(getPeriodTimezone('', DEC, DEC)).toBe('');
    expect(getPeriodTimezone('Nao/Existe', DEC, DEC)).toBe('');
    expect(getPeriodTimezone('UTC', new Date(Number.NaN), DEC)).toBe('');
    expect(getPeriodTimezone('UTC', undefined, DEC)).toBe('');
  });
});

describe('getPeriodLabel', () => {
  const start = new Date(2026, 10, 24);
  const end = new Date(2026, 11, 9, 23, 59, 59, 999);

  // Os espaços de dentro de cada data não quebram linha; nos testes, viram espaços comuns.
  const read = (...args: Parameters<typeof getPeriodLabel>) =>
    getPeriodLabel(...args).replaceAll('\u00a0', ' ');

  it('escreve o ano uma vez só, como no quadro', () => {
    expect(read(start, end, 'pt-BR')).toBe('24 de nov. – 9 de dez. de 2026');
  });

  it('só quebra linha entre as datas, depois do traço', () => {
    expect(getPeriodLabel(start, end, 'pt-BR').split(' ')).toEqual([
      '24\u00a0de\u00a0nov.\u00a0–',
      '9\u00a0de\u00a0dez.\u00a0de\u00a02026',
    ]);
    expect(getPeriodLabel(new Date(2026, 11, 9), end, 'pt-BR')).not.toContain(' ');
    // O que fica entre as datas muda com o idioma.
    for (const locale of ['ru-RU', 'fa-IR', 'en-US']) {
      expect(getPeriodLabel(start, end, locale).split(' ')).toHaveLength(2);
    }
  });

  it('escreve os dois anos quando o intervalo passa de um para o outro', () => {
    expect(read(new Date(2025, 10, 24), end, 'pt-BR')).toBe(
      '24 de nov. de 2025 – 9 de dez. de 2026',
    );
  });

  it('num dia só, mostra só a data', () => {
    expect(read(new Date(2026, 11, 9), end, 'pt-BR')).toBe('9 de dez. de 2026');
  });

  it('usa o calendário gregoriano e os algarismos do resto do painel em árabe e persa', () => {
    for (const locale of ['ar-SA', 'fa-IR']) {
      const label = getPeriodLabel(start, end, locale);
      expect(label).toContain('2026');
      expect(label).toContain('24');
    }
  });

  it('fica vazio com data inválida', () => {
    expect(getPeriodLabel(new Date(Number.NaN), end, 'pt-BR')).toBe('');
    expect(getPeriodLabel(undefined, undefined, 'pt-BR')).toBe('');
  });
});

describe('getPeriodArrows', () => {
  const now = new Date('2026-12-14T15:00:00Z');
  const past = new Date('2026-12-07T23:59:59Z');
  const future = new Date('2026-12-14T23:59:59Z');

  it('aparecem nos períodos prontos e avançam só no passado', () => {
    expect(getPeriodArrows({ value: '7day', endDate: past, now })).toEqual({
      isVisible: true,
      canGoForward: true,
    });
    expect(getPeriodArrows({ value: '0day', endDate: future, now })).toEqual({
      isVisible: true,
      canGoForward: false,
    });
  });

  it('somem no personalizado e em todos os períodos', () => {
    for (const value of ['range:1:2', 'range:1:2:all']) {
      expect(getPeriodArrows({ value, endDate: past, now }).isVisible).toBe(false);
    }
  });
});

describe('parâmetros da URL', () => {
  const allTime = { startDate: new Date(1000), endDate: new Date(2000) };

  it('trocar o período zera as setas, a unidade e a página', () => {
    const params = getPeriodParams('30day', allTime);
    expect(params).toEqual({ date: '30day', offset: undefined, unit: undefined, page: 1 });
    // As chaves precisam existir: é o `undefined` que tira o parâmetro da URL.
    expect(Object.keys(params)).toEqual(['date', 'offset', 'unit', 'page']);
  });

  it('todos os períodos usa as datas dos dados e mantém a unidade', () => {
    const params = getPeriodParams('all', allTime);
    expect(params).toEqual({ date: 'range:1000:2000:all', offset: undefined, page: 1 });
    expect(params).not.toHaveProperty('unit');
  });

  it('sem dados, todos os períodos segue como um valor comum', () => {
    expect(getPeriodParams('all', { startDate: null, endDate: null })).toMatchObject({
      date: 'all',
      page: 1,
    });
  });

  it('as setas andam um período e não mexem no resto', () => {
    expect(getShiftParams(undefined, -1)).toEqual({ offset: -1 });
    expect(getShiftParams('-2', 1)).toEqual({ offset: -1 });
    expect(getShiftParams('-1', 1)).toEqual({ offset: 0 });
  });
});

// Na retenção, o mês e o ano são escolhidos em campos separados.
describe('changeMonth', () => {
  it.each([29, 30, 31])('no dia %i, escolher fevereiro cai em fevereiro', day => {
    const date = changeMonth(new Date(2026, 0, day), { month: 1 });
    expect([date.getFullYear(), date.getMonth()]).toEqual([2026, 1]);
  });

  it('do dia 31, cada mês escolhido é o mês que fica', () => {
    for (let month = 0; month < 12; month++) {
      const date = changeMonth(new Date(2026, 11, 31, 23, 59), { month });
      expect([date.getFullYear(), date.getMonth()]).toEqual([2026, month]);
    }
  });

  it('de 29 de fevereiro, trocar o ano continua em fevereiro', () => {
    const leapDay = new Date(2024, 1, 29);
    for (const year of [2025, 2026, 2028]) {
      const date = changeMonth(leapDay, { year });
      expect([date.getFullYear(), date.getMonth()]).toEqual([year, 1]);
    }
  });

  it('não muda a data recebida', () => {
    const date = new Date(2026, 0, 31);
    changeMonth(date, { month: 1 });
    expect(date).toEqual(new Date(2026, 0, 31));
  });
});
