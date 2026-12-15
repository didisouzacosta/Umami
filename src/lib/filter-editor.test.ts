// Regras do modal de filtros (E0.6.8): abas e campos por tela, e o que vai para a URL ao aplicar.
import { describe, expect, it } from 'vitest';
import { DATA_TYPE } from './constants';
import {
  canExcludeBounce,
  getExcludedFields,
  getFilterParams,
  getFilterTabs,
  getSelectedValues,
  groupFilterFields,
  newPropertyFilter,
  uniqueProperties,
} from './filter-editor';

const websiteId = 'site-1';
const site = `/websites/${websiteId}`;

describe('getFilterTabs', () => {
  it('no painel do site: campos, segmentos, coortes e dados da sessão', () => {
    expect(getFilterTabs({ websiteId, pathname: site })).toEqual([
      'fields',
      'segments',
      'cohorts',
      'session-data',
    ]);
  });

  it('em Eventos, entram os dados do evento antes dos da sessão', () => {
    expect(getFilterTabs({ websiteId, pathname: `${site}/events` })).toEqual([
      'fields',
      'segments',
      'cohorts',
      'event-properties',
      'session-data',
    ]);
  });

  it('em links, pixels e sem site, só os campos', () => {
    expect(getFilterTabs({ websiteId, pathname: '/links/abc' })).toEqual(['fields']);
    expect(getFilterTabs({ websiteId, pathname: '/teams/t/pixels/abc' })).toEqual(['fields']);
    expect(getFilterTabs({ pathname: site })).toEqual(['fields']);
  });
});

describe('getExcludedFields', () => {
  it('o campo evento só existe em Eventos, Replays e Mapas de calor', () => {
    expect(getExcludedFields({ websiteId, pathname: site })).toEqual(['event']);
    for (const page of ['events', 'replays', 'heatmaps']) {
      expect(getExcludedFields({ websiteId, pathname: `${site}/${page}` }), page).toEqual([]);
    }
  });

  it('em links e pixels saem os campos de página', () => {
    const fields = ['path', 'title', 'hostname', 'distinctId', 'tag', 'event'];
    expect(getExcludedFields({ websiteId, pathname: '/links/abc' })).toEqual(fields);
    expect(getExcludedFields({ websiteId, pathname: '/pixels/abc' })).toEqual(fields);
    expect(getExcludedFields({ pathname: site })).toEqual(fields);
  });

  it('em Desempenho saem origem, consulta, evento, tag, id e UTM', () => {
    expect(getExcludedFields({ websiteId, pathname: `${site}/performance` })).toEqual([
      'referrer',
      'query',
      'event',
      'tag',
      'distinctId',
      'utmSource',
      'utmMedium',
      'utmCampaign',
      'utmContent',
      'utmTerm',
    ]);
  });
});

describe('canExcludeBounce', () => {
  it('na visão geral com time, no compartilhamento ou quando a tela libera', () => {
    expect(canExcludeBounce('/teams/t/websites/w')).toBe(true);
    expect(canExcludeBounce('/share/abc')).toBe(true);
    expect(canExcludeBounce(`${site}/events`)).toBe(false);
    expect(canExcludeBounce('/teams/t/websites/w/events')).toBe(false);
    expect(canExcludeBounce(site, true)).toBe(true);
  });
});

describe('groupFilterFields', () => {
  const fields = [
    { name: 'path', filterLabel: 'Caminho', label: 'Caminho', group: 'url' as const },
    { name: 'country', filterLabel: 'País', label: 'País', group: 'location' as const },
    { name: 'utmSource', filterLabel: 'Fonte', label: 'UTM Fonte', group: 'utm' as const },
  ];
  const groups = [
    { key: 'url' as const, label: 'URL' },
    { key: 'sources' as const, label: 'Fontes' },
    { key: 'location' as const, label: 'Localização' },
    { key: 'utm' as const, label: 'UTM' },
  ];

  it('segue a ordem dos grupos, sem grupo vazio nem campo excluído', () => {
    expect(groupFilterFields(fields, groups, ['path'])).toEqual([
      { key: 'location', label: 'Localização', items: [{ id: 'country', label: 'País' }] },
      { key: 'utm', label: 'UTM', items: [{ id: 'utmSource', label: 'Fonte' }] },
    ]);
  });
});

describe('getSelectedValues', () => {
  it('é igual a: vários valores, separados por vírgula', () => {
    expect(getSelectedValues('BR,PT', 'eq')).toEqual(['BR', 'PT']);
    expect(getSelectedValues(['BR'], 'eq')).toEqual(['BR']);
    expect(getSelectedValues('', 'eq')).toEqual([]);
  });

  it('na busca, a vírgula faz parte do valor', () => {
    const regex = '^[a-zA-Z0-9]{21,22}$';
    expect(getSelectedValues(regex, 're')).toEqual([regex]);
    expect(getSelectedValues('a,b', 'c')).toEqual(['a,b']);
  });
});

describe('getFilterParams', () => {
  const base = { filters: [], query: {}, currentFilters: [], pathname: site };

  it('troca os filtros da URL pelos do editor', () => {
    expect(
      getFilterParams({
        ...base,
        currentFilters: [{ name: 'country' }, { name: 'path1' }],
        filters: [
          { name: 'country', operator: 'eq', value: 'BR' },
          { name: 'browser', operator: 'neq', value: 'chrome' },
        ],
        match: 'any',
        segment: 's1',
      }),
    ).toEqual({
      country: 'eq.BR',
      path1: undefined,
      browser: 'neq.chrome',
      segment: 's1',
      cohort: undefined,
      match: 'any',
      excludeBounce: undefined,
    });
  });

  it('"Todos" não vai para a URL, e linha sem valor também não', () => {
    const params = getFilterParams({
      ...base,
      filters: [{ name: 'path', operator: 'eq', value: '' }],
      sessionPropertyFilters: [
        { propertyName: 'plano', dataType: DATA_TYPE.string, operator: 'eq', value: '' },
      ],
      match: 'all',
    });
    expect(Object.values(params).every(value => value === undefined)).toBe(true);
  });

  it('o mesmo campo duas vezes ganha número', () => {
    expect(
      getFilterParams({
        ...base,
        filters: [
          { name: 'path', operator: 'c', value: '/a' },
          { name: 'path', operator: 'c', value: '/b' },
        ],
      }),
    ).toMatchObject({ path: 'c./a', path1: 'c./b' });
  });

  const property = { propertyName: 'plano', dataType: DATA_TYPE.string, operator: 'eq' as const };

  it('dados da sessão em qualquer tela; dados do evento só em Eventos', () => {
    const values = {
      ...base,
      query: { epf0: 'x', epf1: 'y', spf0: 'z', spf1: 'w', date: '7day' },
      eventPropertyFilters: [{ ...property, value: 'a' }],
      sessionPropertyFilters: [{ ...property, value: 'b' }],
    };
    expect(getFilterParams(values)).toMatchObject({
      epf0: undefined,
      epf1: undefined,
      spf0: '1.eq.plano.b',
      spf1: undefined,
    });
    expect(getFilterParams({ ...values, pathname: `${site}/events` })).toMatchObject({
      epf0: '1.eq.plano.a',
      epf1: undefined,
    });
    expect(getFilterParams(values)).not.toHaveProperty('date');
  });

  it('"Excluir rejeição" marcado vira "true"', () => {
    expect(getFilterParams({ ...base, excludeBounce: true }).excludeBounce).toBe('true');
    expect(getFilterParams({ ...base, excludeBounce: false }).excludeBounce).toBeUndefined();
  });
});

describe('propriedades', () => {
  it('a mesma propriedade em dois tipos aparece uma vez, com o primeiro', () => {
    const plano = { propertyName: 'plano', dataType: DATA_TYPE.string };
    const idade = { propertyName: 'idade', dataType: DATA_TYPE.number };
    expect(uniqueProperties([plano, idade, { ...plano, dataType: DATA_TYPE.boolean }])).toEqual([
      plano,
      idade,
    ]);
    expect(uniqueProperties(undefined)).toEqual([]);
  });

  it('a linha nova começa com o operador e o valor do tipo', () => {
    const today = new Date(2026, 11, 14);
    const create = (dataType?: number) => newPropertyFilter({ propertyName: 'p', dataType }, today);

    expect(create(DATA_TYPE.string)).toMatchObject({ operator: 'eq', value: '' });
    expect(create()).toMatchObject({ dataType: DATA_TYPE.string, operator: 'eq', value: '' });
    expect(create(DATA_TYPE.number)).toMatchObject({ operator: 'eq', value: '' });
    expect(create(DATA_TYPE.boolean)).toMatchObject({ operator: 'eq', value: 'true' });
    expect(create(DATA_TYPE.date)).toMatchObject({ operator: 'bf', value: '2026-12-14' });
    expect(create(DATA_TYPE.array)).toMatchObject({ operator: 'c', value: '' });
  });
});
