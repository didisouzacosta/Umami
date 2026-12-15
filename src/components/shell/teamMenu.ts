import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { removeItem } from '@/lib/storage';

/** Chave do item "Minha conta", o contexto pessoal (sem time). */
export const ACCOUNT_KEY = 'user';

/** O ✓ do menu: no time atual ou, sem time, em Minha conta. */
export function getTeamMenuSelection(teamId?: string) {
  return [teamId || ACCOUNT_KEY];
}

/** Os times do menu, com o endereço de cada um; o de pagamento em atraso aparece apagado. */
export function getTeamItems(
  teams: { id: string; name: string; billingStatus?: string | null }[] | undefined,
  getUrl: (url: string) => string,
) {
  return (teams ?? []).map(({ id, name, billingStatus }) => ({
    id,
    name,
    href: getUrl(`/teams/${id}`),
    isDimmed: billingStatus === 'past_due',
  }));
}

/** Minha conta: esquece o último time e volta para o início (no Cloud, recarregando a página). */
export function leaveTeam({
  cloudMode,
  push,
  assign,
}: {
  cloudMode: boolean;
  push: (url: string) => void;
  assign: (url: string) => void;
}) {
  removeItem(LAST_TEAM_CONFIG);

  if (cloudMode) {
    assign('/');
  } else {
    push('/');
  }
}
