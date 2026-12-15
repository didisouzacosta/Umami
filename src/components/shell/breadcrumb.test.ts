// Breadcrumb da barra (E1.1.4): Time ▾ / Entidade ▾ / Página.
import { describe, expect, it } from 'vitest';
import { getEntityHref, getEntityKind, getPageCrumb, isWebsiteSettingsPath } from './breadcrumb';

const renderUrl = (teamId?: string) => (path: string, params?: unknown) =>
  `${teamId ? `/teams/${teamId}` : ''}${path}${params === false ? '' : '?x=1'}`;

describe('entidade', () => {
  it('site, link, pixel ou board, pelo id na rota', () => {
    expect(getEntityKind({ websiteId: 'w' })).toBe('website');
    expect(getEntityKind({ linkId: 'l' })).toBe('link');
    expect(getEntityKind({ pixelId: 'p' })).toBe('pixel');
    expect(getEntityKind({ boardId: 'b' })).toBe('board');
  });

  it('sem entidade fora delas', () => {
    expect(getEntityKind({})).toBeUndefined();
  });
});

describe('escolher outra entidade', () => {
  it('navega para a entidade, com o time e sem a query', () => {
    expect(getEntityHref(renderUrl('t1'), 'website', 'abc')).toBe('/teams/t1/websites/abc');
    expect(getEntityHref(renderUrl(), 'link', 'l2')).toBe('/links/l2');
    expect(getEntityHref(renderUrl(), 'pixel', 'p2')).toBe('/pixels/p2');
    expect(getEntityHref(renderUrl(), 'board', 'b2')).toBe('/boards/b2');
  });

  it('não navega sem valor', () => {
    expect(getEntityHref(renderUrl(), 'website', null)).toBeUndefined();
    expect(getEntityHref(renderUrl(), 'website', undefined)).toBeUndefined();
    expect(getEntityHref(renderUrl(), 'website', '')).toBeUndefined();
  });
});

describe('último nível', () => {
  it('é o rótulo do item ativo da sidebar', () => {
    expect(getPageCrumb({ context: 'website', entity: 'website', activeLabel: 'Eventos' })).toBe(
      'Eventos',
    );
    expect(getPageCrumb({ context: 'main', activeLabel: 'Sites' })).toBe('Sites');
    expect(getPageCrumb({ context: 'settings', activeLabel: 'Perfil' })).toBe('Perfil');
    expect(getPageCrumb({ context: 'admin', activeLabel: 'Usuários' })).toBe('Usuários');
  });

  it('sem item ativo, termina na entidade', () => {
    expect(getPageCrumb({ context: 'website', entity: 'website' })).toBeUndefined();
  });

  it('em link, pixel e board, a lista ativa é o pai: termina na entidade', () => {
    expect(getPageCrumb({ context: 'main', entity: 'link', activeLabel: 'Links' })).toBeUndefined();
    expect(
      getPageCrumb({ context: 'main', entity: 'board', activeLabel: 'Quadros' }),
    ).toBeUndefined();
  });
});

// Configurações do site (E3.2.1, L7.2): as três rotas abrem a mesma página, sem item ativo na sidebar.
const ID = '00000000-0000-0000-0000-000000000000';
const SETTINGS_PATHS = [
  `/websites/${ID}/settings`,
  `/settings/websites/${ID}`,
  `/admin/websites/${ID}`,
  `/teams/t1/websites/${ID}/settings`,
  `/teams/t1/settings/websites/${ID}`,
];

describe('rota de configurações do site', () => {
  it('as três rotas, com ou sem time e com a barra no fim', () => {
    for (const path of SETTINGS_PATHS) {
      expect(isWebsiteSettingsPath(path)).toBe(true);
      expect(isWebsiteSettingsPath(`${path}/`)).toBe(true);
    }
  });

  it('as outras rotas de site e as listas não são', () => {
    for (const path of [
      `/websites/${ID}`,
      `/websites/${ID}/events`,
      `/websites/${ID}/settings/extra`,
      '/settings/websites',
      '/admin/websites',
      '/settings/preferences',
      `/admin/users/${ID}`,
      '/websites',
    ]) {
      expect(isWebsiteSettingsPath(path)).toBe(false);
    }
  });
});

describe('último nível em configurações do site', () => {
  it('termina em "Configurações" nas três rotas', () => {
    for (const pathname of SETTINGS_PATHS) {
      expect(
        getPageCrumb({
          context: 'website',
          entity: 'website',
          pathname,
          settingsLabel: 'Configurações',
        }),
      ).toBe('Configurações');
    }
  });

  it('as outras rotas de site continuam no item ativo ou na entidade', () => {
    const settingsLabel = 'Configurações';
    expect(
      getPageCrumb({
        context: 'website',
        entity: 'website',
        activeLabel: 'Eventos',
        pathname: `/websites/${ID}/events`,
        settingsLabel,
      }),
    ).toBe('Eventos');
    expect(
      getPageCrumb({
        context: 'website',
        entity: 'website',
        pathname: `/websites/${ID}`,
        settingsLabel,
      }),
    ).toBeUndefined();
  });
});
