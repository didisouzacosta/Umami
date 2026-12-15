// Breadcrumb da barra (E1.1.4): Time ▾ / Entidade ▾ / Página.
import { describe, expect, it } from 'vitest';
import { getEntityHref, getEntityKind, getPageCrumb } from './breadcrumb';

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
