// Itens da sidebar por contexto (E1.1.2): o que existe hoje vira regra antes da troca do visual.
import { describe, expect, it } from 'vitest';
import {
  flattenNav,
  getActiveId,
  getAdminNav,
  getMainNav,
  getNavContext,
  getSettingsNav,
  type NavGroup,
  type NavOptions,
} from './nav';

// O renderUrl de verdade põe o prefixo do time e, sem `false`, carrega a query atual.
const options = (teamId?: string, query = ''): NavOptions => ({
  teamId,
  t: (key: string) => key,
  renderUrl: (path, params) =>
    `${teamId ? `/teams/${teamId}` : ''}${path}${params === false ? '' : query}`,
});

const ids = (items: { id: string }[]) => items.map(({ id }) => id);

describe('contexto', () => {
  it('site, configurações, admin ou principal, nessa ordem', () => {
    expect(getNavContext({ pathname: '/websites/abc', websiteId: 'abc' })).toBe('website');
    expect(getNavContext({ pathname: '/websites/abc/settings', websiteId: 'abc' })).toBe('website');
    expect(getNavContext({ pathname: '/settings/profile' })).toBe('settings');
    expect(getNavContext({ pathname: '/teams/t1/settings/teams' })).toBe('settings');
    expect(getNavContext({ pathname: '/admin/users' })).toBe('admin');
    expect(getNavContext({ pathname: '/websites' })).toBe('main');
    expect(getNavContext({ pathname: '/teams/t1/boards' })).toBe('main');
  });
});

describe('principal', () => {
  it('fora de time: Dashboard, Boards, Websites, Links e Pixels', () => {
    const items = getMainNav(options());
    expect(ids(items)).toEqual(['dashboard', 'boards', 'websites', 'links', 'pixels']);
    expect(items.map(({ label }) => label)).toEqual([
      'label.dashboard',
      'label.boards',
      'label.websites',
      'label.links',
      'label.pixels',
    ]);
    expect(items.map(({ path }) => path)).toEqual([
      '/dashboard',
      '/boards',
      '/websites',
      '/links',
      '/pixels',
    ]);
  });

  it('no time: sem Dashboard, com o prefixo do time e sem a query', () => {
    const items = getMainNav(options('t1', '?x=1'));
    expect(ids(items)).toEqual(['boards', 'websites', 'links', 'pixels']);
    expect(items[1].path).toBe('/teams/t1/websites');
  });

  it('ativo pelo começo do caminho', () => {
    const items = getMainNav(options('t1'));
    expect(getActiveId(items, '/teams/t1/websites/abc', 'prefix')).toBe('websites');
    expect(getActiveId(items, '/teams/t1/links', 'prefix')).toBe('links');
    expect(getActiveId(items, '/teams/t1/settings', 'prefix')).toBeUndefined();
  });
});

describe('configurações', () => {
  const find = (groups: NavGroup[], id: string) => groups.find(group => group.id === id);

  it('dois grupos: "Configurações" e "Conexões"', () => {
    const groups = getSettingsNav(options());
    expect(ids(groups)).toEqual(['settings', 'connections']);
    expect(groups.map(({ label }) => label)).toEqual(['label.settings', 'label.connections']);
  });

  it('Configurações: Preferences, Profile, Teams e Security', () => {
    const group = find(getSettingsNav(options()), 'settings');
    expect(ids(group?.items ?? [])).toEqual(['preferences', 'profile', 'teams', 'security']);
  });

  it('Conexões: API keys, MCP, SDKs e API', () => {
    const group = find(getSettingsNav(options()), 'connections');
    expect(ids(group?.items ?? [])).toEqual(['api-keys', 'mcp', 'sdks', 'api']);
    expect(group?.items.map(({ label }) => label)).toEqual([
      'label.api-keys',
      'label.mcp',
      'label.sdks',
      'label.api',
    ]);
  });

  it('mantém o prefixo do time e a query atual', () => {
    const items = flattenNav(getSettingsNav(options('t1', '?x=1')));
    const path = (id: string) => items.find(item => item.id === id)?.path;
    expect(path('teams')).toBe('/teams/t1/settings/teams?x=1');
    expect(path('api-keys')).toBe('/teams/t1/settings/api-keys?x=1');
    expect(path('mcp')).toBe('/teams/t1/settings/connections/mcp?x=1');
    expect(path('sdks')).toBe('/teams/t1/settings/connections/sdks?x=1');
    expect(path('api')).toBe('/teams/t1/settings/connections/api?x=1');
  });

  it('flattenNav devolve os 8 itens na ordem', () => {
    expect(ids(flattenNav(getSettingsNav(options())))).toEqual([
      'preferences',
      'profile',
      'teams',
      'security',
      'api-keys',
      'mcp',
      'sdks',
      'api',
    ]);
  });

  it('ativo quando o caminho contém o do item, sem a query', () => {
    const items = flattenNav(getSettingsNav(options()));
    expect(getActiveId(items, '/settings/api-keys', 'contains')).toBe('api-keys');
    expect(getActiveId(items, '/settings/connections/api', 'contains')).toBe('api');
    expect(getActiveId(items, '/settings/connections/sdks', 'contains')).toBe('sdks');
    expect(getActiveId(items, '/settings/security', 'contains')).toBe('security');

    const teamItems = flattenNav(getSettingsNav(options('t1', '?x=1')));
    expect(getActiveId(teamItems, '/teams/t1/settings/connections/mcp', 'contains')).toBe('mcp');
    expect(getActiveId(teamItems, '/teams/t1/settings/teams/abc', 'contains')).toBe('teams');
  });
});

describe('admin', () => {
  it('um grupo "Administração" com Users, Websites, Teams e Security', () => {
    const group = getAdminNav(options());
    expect(group.label).toBe('label.admin');
    expect(ids(group.items)).toEqual(['users', 'websites', 'teams', 'security']);
    expect(group.items[0].path).toBe('/admin/users');
  });

  it('ativo pelo começo do caminho', () => {
    const group = getAdminNav(options());
    expect(getActiveId(group.items, '/admin/users/abc', 'prefix')).toBe('users');
    expect(getActiveId(group.items, '/admin/websites', 'prefix')).toBe('websites');
  });
});
