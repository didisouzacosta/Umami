// Regras do breadcrumb da barra: Time ▾ / Entidade ▾ / Página.
import type { NavContext } from './nav';

export type EntityKind = 'website' | 'link' | 'pixel' | 'board';

const ENTITY_PATHS: Record<EntityKind, string> = {
  website: '/websites',
  link: '/links',
  pixel: '/pixels',
  board: '/boards',
};

/** A entidade da rota (site, link, pixel ou board), pelo id que a rota traz. */
export function getEntityKind(ids: {
  websiteId?: string;
  linkId?: string;
  pixelId?: string;
  boardId?: string;
}): EntityKind | undefined {
  if (ids.websiteId) return 'website';
  if (ids.linkId) return 'link';
  if (ids.pixelId) return 'pixel';
  if (ids.boardId) return 'board';
  return undefined;
}

/** Para onde ir ao escolher outra entidade no seletor; sem valor, não navega. */
export function getEntityHref(
  renderUrl: (path: string, params?: false) => string,
  kind: EntityKind,
  value: string | number | null | undefined,
): string | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }

  return renderUrl(`${ENTITY_PATHS[kind]}/${value}`, false);
}

/**
 * Último nível: o rótulo do item ativo da sidebar. Sem item ativo, termina na entidade. Em link,
 * pixel e board, o item ativo é a lista (o pai da entidade), então também termina nela.
 */
export function getPageCrumb({
  context,
  entity,
  activeLabel,
}: {
  context: NavContext;
  entity?: EntityKind;
  activeLabel?: string;
}): string | undefined {
  if (context === 'main' && entity) {
    return undefined;
  }

  return activeLabel || undefined;
}
