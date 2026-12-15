// Navegação do site (E1.1.3): as regras de hoje e o estado dos grupos recolhíveis.
import { describe, expect, it } from 'vitest';
import {
  getWebsiteNavSelectedKey,
  WEBSITE_NAV_RESET_PARAMS,
} from '@/components/hooks/useWebsiteNavItems';
import { parseClosedGroups, toggleClosedGroup, WEBSITE_NAV_GROUPS } from './websiteNavGroups';

describe('trocar de seção', () => {
  it('limpa search, page, event, compare, view, unit e excludeBounce', () => {
    expect(Object.keys(WEBSITE_NAV_RESET_PARAMS).sort()).toEqual(
      ['compare', 'event', 'excludeBounce', 'page', 'search', 'unit', 'view'].sort(),
    );
    expect(Object.values(WEBSITE_NAV_RESET_PARAMS).every(value => value === undefined)).toBe(true);
  });
});

describe('item ativo', () => {
  const items = [
    { id: 'overview', path: '/websites/abc?x=1' },
    { id: 'events', path: '/websites/abc/events?x=1' },
    { id: 'errors', path: '/websites/abc/errors?x=1' },
  ];

  it('pelo fim do caminho, sem a query', () => {
    expect(getWebsiteNavSelectedKey(items, '/websites/abc')).toBe('overview');
    expect(getWebsiteNavSelectedKey(items, '/teams/t1/websites/abc/events')).toBe('events');
  });

  it('erros continua ativo dentro do detalhe de um erro', () => {
    expect(getWebsiteNavSelectedKey(items, '/websites/abc/errors/e1')).toBe('errors');
  });

  it('nenhum quando a página não está na lista', () => {
    expect(getWebsiteNavSelectedKey(items, '/websites/abc/settings')).toBeUndefined();
  });

  it('nenhum nas configurações do site, também em /settings e /admin (E3.2.1)', () => {
    expect(getWebsiteNavSelectedKey(items, '/settings/websites/abc')).toBeUndefined();
    expect(getWebsiteNavSelectedKey(items, '/admin/websites/abc')).toBeUndefined();
    expect(getWebsiteNavSelectedKey(items, '/teams/t1/settings/websites/abc')).toBeUndefined();
  });
});

describe('grupos recolhíveis', () => {
  it('os cinco grupos, na ordem', () => {
    expect(WEBSITE_NAV_GROUPS).toEqual(['traffic', 'behavior', 'audience', 'growth', 'monitoring']);
  });

  it('abertos por padrão: nada guardado é nenhum fechado', () => {
    expect(parseClosedGroups(undefined)).toEqual([]);
    expect(parseClosedGroups(null)).toEqual([]);
  });

  it('lê os fechados guardados, só ids conhecidos e sem repetição', () => {
    expect(parseClosedGroups(['audience', 'growth'])).toEqual(['audience', 'growth']);
    expect(parseClosedGroups(['audience', 'x', 3, 'audience'])).toEqual(['audience']);
  });

  it('valor inválido no storage vira nenhum fechado', () => {
    expect(parseClosedGroups('audience')).toEqual([]);
    expect(parseClosedGroups({ audience: true })).toEqual([]);
  });

  it('alternar fecha um aberto e abre um fechado', () => {
    expect(toggleClosedGroup([], 'growth')).toEqual(['growth']);
    expect(toggleClosedGroup(['growth', 'audience'], 'growth')).toEqual(['audience']);
  });
});
