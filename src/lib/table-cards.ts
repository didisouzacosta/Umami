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

/**
 * Como uma lista abre: só cartões no celular; cartões no tablet e tabela no computador, até a
 * pessoa escolher.
 */
export function getDisplayMode({
  isPhone,
  isMobile,
  chosen,
}: {
  isPhone: boolean;
  isMobile: boolean;
  chosen: DisplayMode | null;
}): DisplayMode {
  if (isPhone) {
    return 'cards';
  }

  return chosen ?? (isMobile ? 'cards' : 'table');
}
