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

// Larguras do useBreakpoint do zen: 375 é base, 640 é sm, 768 é md e 1024 é lg.
test('abaixo de 768 a lista é sempre de cartões, mesmo com a tabela escolhida antes', () => {
  for (const breakpoint of ['base', 'sm']) {
    expect(getDisplayMode({ breakpoint, chosen: null })).toBe('cards');
    expect(getDisplayMode({ breakpoint, chosen: 'table' })).toBe('cards');
  }
});

test('a partir de 768 abre em tabela', () => {
  for (const breakpoint of ['md', 'lg', 'xl', '2xl']) {
    expect(getDisplayMode({ breakpoint, chosen: null })).toBe('table');
  }
});

test('a partir de 768 a escolha da pessoa vale', () => {
  expect(getDisplayMode({ breakpoint: 'md', chosen: 'cards' })).toBe('cards');
  expect(getDisplayMode({ breakpoint: 'lg', chosen: 'cards' })).toBe('cards');
  expect(getDisplayMode({ breakpoint: 'lg', chosen: 'table' })).toBe('table');
});

test('antes de medir a tela, vale a tabela', () => {
  expect(getDisplayMode({ breakpoint: null, chosen: null })).toBe('table');
});
