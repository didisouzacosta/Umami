// Formulário do link do site (E3.4.2): a função é a de antes da troca visual. Um link novo abre com
// Visão geral e Eventos marcados, filtros ligados e tema Sistema; ao salvar, toda seção vai como
// boolean e "system" vira `undefined`; "Salvar" exige nome e ao menos uma seção.
import { describe, expect, it } from 'vitest';
import {
  getShareFormDefaults,
  getShareParameters,
  getThemeModes,
  isShareFormIncomplete,
  SHARE_SECTION_IDS,
} from './share-form';

const IDS = [
  'overview',
  'events',
  'sessions',
  'compare',
  'breakdown',
  'goals',
  'funnels',
  'journeys',
  'retention',
  'utm',
  'revenue',
  'attribution',
  'realtime',
  'performance',
];

describe('seções', () => {
  it('os 14 ids de SHARE_NAV_ITEMS, na mesma ordem', () => {
    expect(SHARE_SECTION_IDS).toEqual(IDS);
  });
});

describe('padrões', () => {
  it('link novo: nome vazio, filtros ligados, tema Sistema, Visão geral e Eventos marcados', () => {
    const values = getShareFormDefaults();

    expect(values).toMatchObject({ name: '', allowFilter: true, theme: 'system' });
    for (const id of IDS) {
      expect(values[id], id).toBe(id === 'overview' || id === 'events');
    }
  });

  it('com um link, valem os valores dele', () => {
    const values = getShareFormDefaults({
      name: 'Relatório do cliente',
      parameters: {
        overview: false,
        events: false,
        goals: true,
        realtime: true,
        allowFilter: false,
        theme: 'dark',
      },
    });

    expect(values).toMatchObject({
      name: 'Relatório do cliente',
      allowFilter: false,
      theme: 'dark',
      overview: false,
      events: false,
      goals: true,
      realtime: true,
      sessions: false,
    });
  });

  it('link sem tema gravado abre em Sistema', () => {
    expect(getShareFormDefaults({ name: 'A', parameters: {} }).theme).toBe('system');
  });
});

describe('parâmetros', () => {
  it('os 14 ids sempre presentes, como boolean', () => {
    const parameters = getShareParameters({ name: 'A', overview: true, goals: undefined });

    for (const id of IDS) {
      expect(typeof parameters[id], id).toBe('boolean');
    }
    expect(parameters.overview).toBe(true);
    expect(parameters.goals).toBe(false);
    expect(parameters.events).toBe(false);
  });

  it('só as seções marcadas ficam liberadas', () => {
    const parameters = getShareParameters({ name: 'A', overview: true, realtime: true });

    expect(IDS.filter(id => parameters[id])).toEqual(['overview', 'realtime']);
  });

  it('não leva campos que não são seções', () => {
    const parameters = getShareParameters({ name: 'A', overview: true, extra: true } as any);

    expect(Object.keys(parameters).sort()).toEqual([...IDS, 'allowFilter', 'theme'].sort());
  });

  it('allowFilter: o valor da chave, e verdadeiro por padrão', () => {
    expect(getShareParameters({ name: 'A' }).allowFilter).toBe(true);
    expect(getShareParameters({ name: 'A', allowFilter: false }).allowFilter).toBe(false);
    expect(getShareParameters({ name: 'A', allowFilter: true }).allowFilter).toBe(true);
  });

  it('"system" vira undefined; "light" e "dark" passam como estão', () => {
    expect(getShareParameters({ name: 'A', theme: 'system' }).theme).toBeUndefined();
    expect(getShareParameters({ name: 'A' }).theme).toBeUndefined();
    expect(getShareParameters({ name: 'A', theme: 'light' }).theme).toBe('light');
    expect(getShareParameters({ name: 'A', theme: 'dark' }).theme).toBe('dark');
  });
});

describe('incompleto', () => {
  it('sem nome, dá verdadeiro', () => {
    expect(isShareFormIncomplete({ name: '', overview: true })).toBe(true);
    expect(isShareFormIncomplete({ overview: true })).toBe(true);
  });

  it('sem nenhuma seção marcada, dá verdadeiro', () => {
    expect(isShareFormIncomplete({ name: 'A' })).toBe(true);
    expect(isShareFormIncomplete({ name: 'A', overview: false, events: false })).toBe(true);
  });

  it('filtros ligados não contam como seção', () => {
    expect(isShareFormIncomplete({ name: 'A', allowFilter: true })).toBe(true);
  });

  it('com nome e uma seção, dá falso', () => {
    expect(isShareFormIncomplete({ name: 'A', performance: true })).toBe(false);
    expect(isShareFormIncomplete(getShareFormDefaults({ name: 'A' }))).toBe(false);
  });
});

describe('opções do tema', () => {
  it('com includeSystem: Sistema, Claro e Escuro, nessa ordem', () => {
    expect(getThemeModes(true)).toEqual(['system', 'light', 'dark']);
  });

  it('sem ele: Claro e Escuro', () => {
    expect(getThemeModes(false)).toEqual(['light', 'dark']);
    expect(getThemeModes()).toEqual(['light', 'dark']);
  });
});
