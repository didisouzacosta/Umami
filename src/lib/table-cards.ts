interface CardColumn {
  label?: unknown;
  hidden?: boolean;
}

// O nome em branco (' ') também conta como sem nome.
const hasLabel = ({ label }: CardColumn) =>
  typeof label === 'string' ? !!label.trim() : label !== undefined && label !== null;

/**
 * Como as colunas de uma tabela entram num cartão: a primeira vira o título, as sem nome (editar,
 * excluir) ficam ao lado dele e as outras viram campos com rótulo.
 */
export function splitCardColumns<T extends CardColumn>(columns: T[]) {
  const [title, ...rest] = columns.filter(({ hidden }) => !hidden);

  return {
    title: title as T | undefined,
    fields: rest.filter(hasLabel),
    actions: rest.filter(column => !hasLabel(column)),
  };
}

export type DisplayMode = 'table' | 'cards';

// Larguras do `useBreakpoint` do zen abaixo de 768 px.
const PHONE_BREAKPOINTS = ['base', 'sm'];

/**
 * Como uma lista abre: abaixo de 768 px, só cartões; a partir de 768, tabela, até a pessoa escolher.
 * Antes de medir a tela (`null`), vale a tabela.
 */
export function getDisplayMode({
  breakpoint,
  chosen,
}: {
  breakpoint: string | null;
  chosen: DisplayMode | null;
}): DisplayMode {
  if (breakpoint && PHONE_BREAKPOINTS.includes(breakpoint)) {
    return 'cards';
  }

  return chosen ?? 'table';
}
