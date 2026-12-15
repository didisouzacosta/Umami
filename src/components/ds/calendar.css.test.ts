// Calendário e período personalizado (E0.6.6), conferidos contra a L4.2. Lê o código: o projeto não
// tem teste de interface.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const FORM = 'src/components/metrics/DatePickerForm';
const css = stripCssComments(readSource('src/app/controls.css'));
const rules = parseCssRules(css).filter(({ selector }) =>
  selector.includes('[data-slot="calendar"]'),
);

const styleWith = (...parts: string[]) =>
  Object.assign(
    {},
    ...rules
      .filter(({ selector }) => parts.every(part => selector.includes(part)))
      .map(({ declarations }) => declarations),
  );
const styleOf = (selector: string) =>
  Object.assign(
    {},
    ...rules.filter(rule => rule.selector === selector).map(({ declarations }) => declarations),
  );
const DAY = '[data-slot="calendar"] [data-slot="calendar-day-button"]';

describe('calendário', () => {
  it('dia de 36 px, com raio 8', () => {
    expect(styleOf(':where([data-slot="calendar"])')['--cell-size']).toBe(
      'calc(var(--spacing) * 9)',
    );
    expect(styleOf(`:where(${DAY})`)).toMatchObject({
      'border-radius': 'var(--zen-radius)',
      'font-size': 'var(--ds-text-body)',
    });
  });

  it('selecionado, início e fim em accent', () => {
    const base = rules.filter(({ selector }) => !/:hover|:focus-visible/.test(selector));
    for (const state of ['selected-single', 'range-start', 'range-end']) {
      const rule = base.find(({ selector }) => selector.includes(`[data-${state}="true"]`));
      expect(rule?.declarations, state).toMatchObject({
        'background-color': 'var(--zen-primary)',
        color: 'var(--zen-primary-fg)',
      });
    }
  });

  it('intervalo em accent-subtle, arredondado nas pontas da semana e do mês', () => {
    expect(styleOf(':where([data-slot="calendar"] .rdp-range_middle)')['background-color']).toBe(
      'var(--ds-accent-subtle)',
    );
    const start = styleWith('[role="gridcell"]:first-child', '[data-hidden] + [role="gridcell"]');
    expect(start['border-start-start-radius']).toBe('var(--zen-radius)');
    const end = styleWith('[role="gridcell"]:last-child', ':has(+ [data-hidden])');
    expect(end['border-end-end-radius']).toBe('var(--zen-radius)');
  });

  it('hoje com anel de 1 px em accent', () => {
    expect(styleWith('[data-today]')['box-shadow']).toBe('inset 0 0 0 1px var(--zen-primary)');
  });

  it('dias futuros e fora dos limites apagados, e só os de fora não respondem', () => {
    expect(styleWith('.rdp-future').color).toBe('var(--ds-fg-subtle)');
    expect(styleWith(':disabled')).toMatchObject({ color: 'var(--ds-fg-subtle)', opacity: '1' });
    expect(styleWith('.rdp-future')['pointer-events']).toBeUndefined();
  });

  it('usa lados lógicos: nos idiomas da direita para a esquerda, as pontas trocam', () => {
    for (const { selector, declarations } of rules) {
      for (const name of Object.keys(declarations)) {
        expect(name, selector).not.toMatch(/left|right/);
      }
    }
  });
});

describe('modal do período', () => {
  const filter = readSource('src/components/input/DateFilter.tsx').replace(/\s+/g, ' ');

  it('é o do design system, M e em tela cheia no celular', () => {
    expect(filter).toContain("from '@/components/ds/Modal'");
    expect(filter).not.toContain('ControlledDialog');
    expect(filter).toMatch(/<Modal title=\{t\(labels\.customRange\)\} size="M" fillPhone/);
  });

  it('o formulário e o calendário não têm cor solta', () => {
    const module = stripCssComments(readSource(`${FORM}.module.css`));
    expect(module).not.toBe('');
    expect(module).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  });

  it('o calendário recebe o idioma e o sentido do painel', () => {
    const calendar = readSource('src/components/ds/Calendar.tsx');
    expect(calendar).toMatch(/\{\.\.\.useCalendarLocale\(\)\}|\{\.\.\.calendarLocale\}/);
    expect(calendar).toContain('getCalendarLocaleProps(');
    expect(readSource(`${FORM}.tsx`)).toContain("from '@/components/ds/Calendar'");
  });
});

// E0.6.11: os outros calendários também seguem o idioma do painel.
describe('calendários fora do período', () => {
  it('o das notas do gráfico recebe o idioma pelo calendarProps', () => {
    const form = readSource(
      'src/app/(main)/websites/[websiteId]/annotations/AnnotationEditForm.tsx',
    ).replace(/\s+/g, ' ');
    expect(form).toContain('useCalendarLocale()');
    expect(form).toMatch(/<DatePicker [^>]*calendarProps=\{calendarLocale\}/);
  });

  it('o do filtro de propriedade por data recebe o idioma', () => {
    const record = readSource('src/components/property-data/PropertyFilterRecord.tsx').replace(
      /\s+/g,
      ' ',
    );
    expect(record).toContain('useCalendarLocale()');
    expect(record).toMatch(/<Calendar \{\.\.\.calendarLocale\}/);
  });
});
