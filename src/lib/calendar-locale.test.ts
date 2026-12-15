// Idioma dos calendários (E0.6.11): o do período, o das notas do gráfico e o do filtro de
// propriedade por data seguem o idioma do painel.
import { describe, expect, it } from 'vitest';
import { getCalendarLocaleProps } from './calendar-locale';

const TEXTS = { previous: 'Período anterior', next: 'Próximo período', today: 'Hoje' };
const DECEMBER = new Date(2026, 11, 15);
const SUNDAY = new Date(2026, 11, 13);

describe('getCalendarLocaleProps', () => {
  it('em português: mês, dias da semana e primeiro dia do idioma', () => {
    const props = getCalendarLocaleProps('pt-BR', TEXTS);

    expect(props.dir).toBe('ltr');
    expect(props.locale.code).toBe('pt-BR');
    expect(props.formatters.formatCaption(DECEMBER)).toBe('Dezembro de 2026');
    expect(props.formatters.formatWeekdayName(SUNDAY)).toBe('D');
  });

  it('em inglês, da esquerda para a direita, começando no domingo', () => {
    const props = getCalendarLocaleProps('en-US', TEXTS);

    expect(props.dir).toBe('ltr');
    expect(props.locale.options?.weekStartsOn).toBe(0);
    expect(props.formatters.formatCaption(DECEMBER)).toBe('December 2026');
    expect(props.formatters.formatWeekdayName(SUNDAY)).toBe('S');
  });

  it('em árabe, da direita para a esquerda e com o mês em árabe', () => {
    const props = getCalendarLocaleProps('ar-SA', TEXTS);

    expect(props.dir).toBe('rtl');
    expect(props.locale.code).toMatch(/^ar/);
    expect(props.formatters.formatCaption(DECEMBER)).toMatch(/\p{Script=Arabic}/u);
    expect(props.formatters.formatCaption(DECEMBER)).toContain('2026');
  });

  it('os rótulos para o leitor de tela vêm dos textos do painel', () => {
    const { labels } = getCalendarLocaleProps('pt-BR', TEXTS);

    expect(labels.labelPrevious(undefined)).toBe('Período anterior');
    expect(labels.labelNext(undefined)).toBe('Próximo período');
    expect(labels.labelGrid(DECEMBER)).toBe('Dezembro de 2026');
    expect(labels.labelDayButton(DECEMBER, {})).toBe('terça-feira, 15 de dezembro de 2026');
    expect(labels.labelDayButton(DECEMBER, { today: true })).toBe(
      'Hoje, terça-feira, 15 de dezembro de 2026',
    );
  });
});
