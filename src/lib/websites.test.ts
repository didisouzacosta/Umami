import { describe, expect, it } from 'vitest';
import {
  canAddWebsite,
  canEditWebsites,
  getSiteInitial,
  getWebsiteListState,
  showListAddButton,
  showSiteInitial,
} from './websites';

const TEAM = 'team-1';
const admin = { id: 'u-admin', role: 'admin' };
const user = { id: 'u-user', role: 'user' };
const viewOnly = { id: 'u-view', role: 'view-only' };
const member = (userId: string, role: string) => ({ userId, role });

// A regra que estava em WebsitesPage.tsx. Os testes travam o comportamento de hoje.
describe('sem time (lista pessoal)', () => {
  it('admin e usuário editam e adicionam', () => {
    for (const person of [admin, user]) {
      expect(canEditWebsites({ user: person })).toBe(true);
      expect(canAddWebsite({ user: person })).toBe(true);
    }
  });

  it('view-only global não edita nem adiciona', () => {
    expect(canEditWebsites({ user: viewOnly })).toBe(false);
    expect(canAddWebsite({ user: viewOnly })).toBe(false);
  });
});

describe('no time', () => {
  it('membro do time edita e adiciona', () => {
    for (const role of ['team-owner', 'team-manager', 'team-member']) {
      const members = [member(user.id, role)];
      expect(canEditWebsites({ user, teamId: TEAM, members })).toBe(true);
      expect(canAddWebsite({ user, teamId: TEAM, members })).toBe(true);
    }
  });

  it('team-view-only não edita nem adiciona', () => {
    const members = [member(user.id, 'team-view-only')];
    expect(canEditWebsites({ user, teamId: TEAM, members })).toBe(false);
    expect(canAddWebsite({ user, teamId: TEAM, members })).toBe(false);
  });

  it('quem não é do time não edita nem adiciona, nem o admin', () => {
    const members = [member('outra-pessoa', 'team-owner')];
    expect(canEditWebsites({ user: admin, teamId: TEAM, members })).toBe(false);
    expect(canAddWebsite({ user: admin, teamId: TEAM, members })).toBe(false);
  });

  it('antes dos membros chegarem, nada aparece', () => {
    expect(canEditWebsites({ user, teamId: TEAM })).toBe(false);
    expect(canAddWebsite({ user, teamId: TEAM })).toBe(false);
  });

  // Herdado e mantido de propósito (grooming da UMR-15): vê o lápis, não vê "Adicionar site".
  it('view-only global que é membro comum do time edita, mas não adiciona', () => {
    const members = [member(viewOnly.id, 'team-member')];
    expect(canEditWebsites({ user: viewOnly, teamId: TEAM, members })).toBe(true);
    expect(canAddWebsite({ user: viewOnly, teamId: TEAM, members })).toBe(false);
  });
});

describe('estado da lista', () => {
  const page = (count: number, search?: string) => ({
    data: Array.from({ length: Math.min(count, 20) }, (_, index) => ({ id: String(index) })),
    count,
    page: 1,
    pageSize: 20,
    search,
  });

  it('carregando: a primeira busca, ou uma nova sem nada na tela', () => {
    expect(getWebsiteListState({ isLoading: true })).toBe('loading');
    expect(getWebsiteListState({ isFetching: true, data: page(0) })).toBe('loading');
  });

  it('com dados, inclusive enquanto atualiza', () => {
    expect(getWebsiteListState({ data: page(3) })).toBe('rows');
    expect(getWebsiteListState({ data: page(3), isFetching: true })).toBe('rows');
  });

  it('vazio inicial: sem busca e nenhum site', () => {
    expect(getWebsiteListState({ data: page(0) })).toBe('empty');
    expect(getWebsiteListState({ data: page(0), search: '' })).toBe('empty');
  });

  it('busca sem resultado: com busca e nada encontrado', () => {
    expect(getWebsiteListState({ data: page(0), search: 'padaria' })).toBe('no-results');
  });

  it('página além do fim não é o vazio inicial', () => {
    expect(getWebsiteListState({ data: { ...page(0), count: 25 } })).toBe('no-results');
  });

  it('erro', () => {
    expect(getWebsiteListState({ error: new Error('falhou') })).toBe('error');
  });

  it('o botão do cabeçalho só some no vazio inicial, que tem o próprio botão', () => {
    expect(showListAddButton('loading')).toBe(true);
    expect(showListAddButton('rows')).toBe(true);
    expect(showListAddButton('no-results')).toBe(true);
    expect(showListAddButton('error')).toBe(true);
    expect(showListAddButton('empty')).toBe(false);
  });
});

describe('inicial do ícone do site', () => {
  it('primeira letra do nome, em maiúscula e com o acento', () => {
    expect(getSiteInitial('loja Exemplo')).toBe('L');
    expect(getSiteInitial('ética')).toBe('É');
    expect(getSiteInitial('Ônibus')).toBe('Ô');
  });

  it('ignora o espaço do começo', () => {
    expect(getSiteInitial('   blog')).toBe('B');
  });

  it('nome vazio não tem inicial', () => {
    expect(getSiteInitial('')).toBe('');
    expect(getSiteInitial('   ')).toBe('');
    expect(getSiteInitial(undefined)).toBe('');
  });

  it('não quebra caracteres de dois códigos', () => {
    expect(getSiteInitial('🦊 Raposa')).toBe('🦊');
  });

  it('cai para a inicial no modo privado, sem domínio ou quando a imagem falha', () => {
    expect(showSiteInitial({ domain: 'exemplo.com' })).toBe(false);
    expect(showSiteInitial({ domain: 'exemplo.com', privateMode: true })).toBe(true);
    expect(showSiteInitial({ domain: '' })).toBe(true);
    expect(showSiteInitial({ domain: 'exemplo.com', failed: true })).toBe(true);
  });
});
