export type LoadingState = 'loading' | 'refreshing' | 'error' | 'empty' | 'content';

export interface LoadingStateInput {
  data?: unknown;
  error?: unknown;
  isEmpty?: boolean;
  isLoading?: boolean;
  isFetching?: boolean;
}

/**
 * O que o `LoadingPanel` mostra. Uma nova busca só mantém o conteúdo (`refreshing`) quando há dados
 * na tela e o último resultado não foi um erro: número antigo nunca aparece como se fosse o novo.
 */
export function getLoadingState({
  data,
  error,
  isEmpty = checkEmpty(data),
  isLoading,
  isFetching,
}: LoadingStateInput): LoadingState {
  if (isLoading) return 'loading';
  if (isFetching) return data && !isEmpty && !error ? 'refreshing' : 'loading';
  if (error) return 'error';

  return isEmpty ? 'empty' : 'content';
}

function checkEmpty(data: unknown) {
  if (!data) return false;

  if (Array.isArray(data)) {
    return data.length <= 0;
  }

  if (typeof data === 'object') {
    return Object.keys(data).length <= 0;
  }

  return !!data;
}
