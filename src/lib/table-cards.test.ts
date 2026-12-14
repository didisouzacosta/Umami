import { expect, test } from 'vitest';
import { getDisplayMode, splitCardColumns } from './table-cards';

const name = { id: 'name', label: 'Nome' };
const domain = { id: 'domain', label: 'Domínio' };
const created = { id: 'created', label: 'Criado' };

test('a primeira coluna vira o título do cartão e as outras viram campos', () => {
  expect(splitCardColumns([name, domain, created])).toEqual({
    title: name,
    fields: [domain, created],
    actions: [],
  });
});

test('coluna sem nome é de ação e fica ao lado do título', () => {
  // A lista de sites usa um espaço no lugar do nome.
  const action = { id: 'action', label: undefined };
  const blank = { id: 'edit', label: ' ' };

  expect(splitCardColumns([name, domain, action, blank])).toEqual({
    title: name,
    fields: [domain],
    actions: [action, blank],
  });
});

test('a primeira coluna é o título mesmo sem nome', () => {
  const avatar = { id: 'avatar', label: undefined };

  expect(splitCardColumns([avatar, domain])).toEqual({
    title: avatar,
    fields: [domain],
    actions: [],
  });
});

test('coluna escondida não entra, nem como título', () => {
  expect(splitCardColumns([{ ...name, hidden: true }, domain, created]).title).toBe(domain);
});

test('sem colunas não quebra', () => {
  expect(splitCardColumns([])).toEqual({ title: undefined, fields: [], actions: [] });
});

test('no celular a lista é sempre de cartões, mesmo com a tabela escolhida antes', () => {
  expect(getDisplayMode({ isPhone: true, isMobile: true, chosen: 'table' })).toBe('cards');
});

test('no tablet abre em cartões, mas a escolha da pessoa vale', () => {
  expect(getDisplayMode({ isPhone: false, isMobile: true, chosen: null })).toBe('cards');
  expect(getDisplayMode({ isPhone: false, isMobile: true, chosen: 'table' })).toBe('table');
});

test('no computador abre em tabela, mas a escolha da pessoa vale', () => {
  expect(getDisplayMode({ isPhone: false, isMobile: false, chosen: null })).toBe('table');
  expect(getDisplayMode({ isPhone: false, isMobile: false, chosen: 'cards' })).toBe('cards');
});
