import { ROLES } from '@/lib/constants';

interface WebsitePermissionInput {
  user: { id: string; role: string };
  teamId?: string;
  /** Membros do time (`useTeamMembersQuery`); sem eles, ninguém do time edita ainda. */
  members?: { userId: string; role: string }[];
}

/**
 * Quem edita os sites da lista (o lápis). No time: quem é membro e não é `team-view-only`. Fora dele:
 * quem não é view-only global.
 */
export function canEditWebsites({ user, teamId, members }: WebsitePermissionInput) {
  if (teamId) {
    return !!members?.some(
      member => member.userId === user.id && member.role !== ROLES.teamViewOnly,
    );
  }

  return user.role !== ROLES.viewOnly;
}

/**
 * Quem vê "Adicionar site": quem edita e não é view-only global. Por isso o view-only global que é
 * membro comum de um time vê o lápis e não vê o botão (herdado do upstream e mantido).
 */
export function canAddWebsite(input: WebsitePermissionInput) {
  return canEditWebsites(input) && input.user.role !== ROLES.viewOnly;
}

/**
 * Quem vê o "Editar" no cabeçalho do site (E4.1.1): o espelho de `canUpdateWebsite`, que é quem barra de
 * verdade. O admin edita tudo; o view-only global, nada (nem como membro da equipe, ao contrário do lápis
 * da lista). Site pessoal: só o dono. Site da equipe: o membro que não é só leitura, o mesmo critério de
 * `canEditWebsites`, que fica falso enquanto os membros carregam. No share, nunca.
 */
export function canEditWebsite({
  user,
  website,
  members,
  isShare,
}: {
  user?: { id: string; role: string; isAdmin?: boolean };
  website?: { userId?: string | null; teamId?: string | null };
  members?: { userId: string; role: string }[];
  isShare?: boolean;
}) {
  if (isShare || !user || !website) return false;
  if (user.isAdmin || user.role === ROLES.admin) return true;
  if (user.role === ROLES.viewOnly) return false;
  if (website.teamId) return canEditWebsites({ user, teamId: website.teamId, members });

  return !!website.userId && website.userId === user.id;
}

export type WebsiteListState = 'loading' | 'error' | 'rows' | 'empty' | 'no-results';

/**
 * O que a lista de sites mostra. O vazio inicial (nenhum site, sem busca) tem tela própria; a busca
 * sem resultado mostra só a mensagem. Como o `LoadingPanel`, uma nova busca sem nada na tela carrega.
 */
export function getWebsiteListState({
  data,
  error,
  isLoading,
  isFetching,
  search,
}: {
  data?: { data?: unknown[]; count?: number };
  error?: unknown;
  isLoading?: boolean;
  isFetching?: boolean;
  search?: string;
}): WebsiteListState {
  const hasRows = (data?.data?.length ?? 0) > 0;

  if (isLoading || (isFetching && !hasRows)) return 'loading';
  if (error) return 'error';
  if (hasRows) return 'rows';

  return !search && !data?.count ? 'empty' : 'no-results';
}

/** O botão do cabeçalho some só no vazio inicial, que tem o próprio botão. */
export function showListAddButton(state: WebsiteListState) {
  return state !== 'empty';
}

/** A inicial do nome no ícone do site, com o acento: "ética" → "É". */
export function getSiteInitial(name = '') {
  // Array.from separa por caractere: um emoji ocupa dois códigos.
  return (Array.from(name.trim())[0] ?? '').toUpperCase();
}

/** O ícone do site mostra a inicial quando não há favicon para mostrar. */
export function showSiteInitial({
  domain,
  privateMode,
  failed,
}: {
  domain?: string;
  privateMode?: boolean;
  failed?: boolean;
}) {
  return !!privateMode || !domain || !!failed;
}
