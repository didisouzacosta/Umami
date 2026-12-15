// Itens da sidebar por contexto (E1.1.2): o que existe hoje vira regra antes da troca do visual.
import { describe, expect, it } from 'vitest';
import {
  getActiveId,
  getAdminNav,
  getMainNav,
  getNavContext,
  getSettingsNav,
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
  it('um grupo "Configurações" com Preferences, Profile, Teams, Security e API keys', () => {
    const group = getSettingsNav(options());
    expect(group.label).toBe('label.settings');
    expect(ids(group.items)).toEqual(['preferences', 'profile', 'teams', 'security', 'api-keys']);
  });

  it('mantém o prefixo do time e a query atual', () => {
    const group = getSettingsNav(options('t1', '?x=1'));
    expect(group.items[2].path).toBe('/teams/t1/settings/teams?x=1');
  });

  it('ativo quando o caminho contém o do item, sem a query', () => {
    const group = getSettingsNav(options('t1', '?x=1'));
    expect(getActiveId(group.items, '/teams/t1/settings/teams/abc', 'contains')).toBe('teams');
    expect(getActiveId(group.items, '/teams/t1/settings/security', 'contains')).toBe('security');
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
