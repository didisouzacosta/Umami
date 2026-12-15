// Destino da raiz (E2.3.2, UMR-189): a regra que o page.test.tsx do upstream conferia, agora numa
// função pura, para a raiz poder mostrar a tela de carregamento enquanto redireciona.
import { expect, it } from 'vitest';
import { getRootDestination } from './root-redirect';

// Sem token o usuário não pode estar logado: passar por /websites só piscaria antes do /login.
it('manda quem não tem token direto para o login', () => {
  expect(getRootDestination({ cloudMode: false, hasToken: false, lastTeam: null })).toBe('/login');
});

it('o login vem antes do último time quando não há token', () => {
  expect(getRootDestination({ cloudMode: false, hasToken: false, lastTeam: 'team-1' })).toBe(
    '/login',
  );
});

it('manda quem está logado para os sites', () => {
  expect(getRootDestination({ cloudMode: false, hasToken: true, lastTeam: null })).toBe(
    '/websites',
  );
});

it('devolve quem está logado ao último time', () => {
  expect(getRootDestination({ cloudMode: false, hasToken: true, lastTeam: 'team-1' })).toBe(
    '/teams/team-1/websites',
  );
});

// O login da nuvem não usa o token local: a falta dele não força o /login.
it('mantém o fluxo normal no modo nuvem', () => {
  expect(getRootDestination({ cloudMode: true, hasToken: false, lastTeam: null })).toBe(
    '/websites',
  );
  expect(getRootDestination({ cloudMode: true, hasToken: false, lastTeam: 'team-1' })).toBe(
    '/teams/team-1/websites',
  );
});
