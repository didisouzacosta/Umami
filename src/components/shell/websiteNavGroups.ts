// Grupos recolhíveis da navegação do site: abertos por padrão; o navegador guarda só os fechados.
export const WEBSITE_NAV_GROUPS = ['traffic', 'behavior', 'audience', 'growth', 'monitoring'];

export const WEBSITE_NAV_GROUPS_STORAGE = 'umami.website-nav.closed';

/** Lê o valor guardado: só ids conhecidos, sem repetição; qualquer outra coisa é nenhum fechado. */
export function parseClosedGroups(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return WEBSITE_NAV_GROUPS.filter(id => value.includes(id));
}

export function toggleClosedGroup(closed: string[], id: string): string[] {
  return closed.includes(id) ? closed.filter(item => item !== id) : [...closed, id];
}
