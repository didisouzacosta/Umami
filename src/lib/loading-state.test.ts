// Qual estado o LoadingPanel mostra (E0.6.4).
import { describe, expect, it } from 'vitest';
import { getLoadingState } from './loading-state';

const rows = [{ x: '/', y: 1 }];

describe('getLoadingState', () => {
  it.each([
    ['primeira busca', { isLoading: true, isFetching: true }, 'loading'],
    ['busca sem dados na tela', { isFetching: true }, 'loading'],
    ['nova busca com a lista vazia na tela', { data: [], isFetching: true }, 'loading'],
    ['nova busca com `isEmpty`', { data: rows, isEmpty: true, isFetching: true }, 'loading'],
    ['nova busca com dados na tela', { data: rows, isFetching: true }, 'refreshing'],
    ['nova busca com um objeto na tela', { data: { visitors: 0 }, isFetching: true }, 'refreshing'],
    ['uma das buscas ainda sem dados', { data: rows, isLoading: true }, 'loading'],
    ['dados na tela, sem busca', { data: rows }, 'content'],
    ['sem `data`: quem chama decide o que mostrar', {}, 'content'],
    ['lista vazia', { data: [] }, 'empty'],
    ['objeto vazio', { data: {} }, 'empty'],
    ['`isEmpty` manda mais que os dados', { data: [], isEmpty: false }, 'content'],
  ])('%s', (_, state, expected) => {
    expect(getLoadingState(state)).toBe(expected);
  });

  it('busca que falhou mostra o erro, e não os números antigos', () => {
    const error = new Error('falhou');
    expect(getLoadingState({ error })).toBe('error');
    expect(getLoadingState({ data: rows, error })).toBe('error');
  });

  it('tentar de novo depois do erro não volta com os números antigos', () => {
    expect(getLoadingState({ data: rows, error: 'falhou', isFetching: true })).toBe('loading');
  });
});
