// Quem pode transferir um site (E3.5.1). A regra é a de antes do redesign, só tirada da tela:
// - no admin, a ação não aparece;
// - site pessoal (sem equipe na URL): quem é proprietário ou gerente de alguma equipe;
// - site de equipe: só o proprietário dela.
// Enquanto as equipes carregam, fica desabilitado. Só a página de equipes recebida conta (UMI-49).
import { ROLES } from '@/lib/constants';

export type TransferState = 'hidden' | 'enabled' | 'disabled-user' | 'disabled-team';

export interface TransferTeam {
  id: string;
  members: { role: string; userId: string }[];
}

const TRANSFER_ROLES: string[] = [ROLES.teamOwner, ROLES.teamManager];

/** As equipes para onde a pessoa pode levar um site pessoal: as que ela é proprietária ou gerente. */
export function getTransferTeams<T extends TransferTeam>({
  teams,
  userId,
}: {
  teams?: T[];
  userId: string;
}): T[] {
  return (
    teams?.filter(({ members }) =>
      members.some(member => member.userId === userId && TRANSFER_ROLES.includes(member.role)),
    ) ?? []
  );
}

export function getTransferState({
  isAdmin,
  teamId,
  teams,
  userId,
}: {
  isAdmin: boolean;
  teamId?: string;
  teams?: TransferTeam[];
  userId: string;
}): TransferState {
  if (isAdmin) {
    return 'hidden';
  }

  if (!teamId) {
    return getTransferTeams({ teams, userId }).length > 0 ? 'enabled' : 'disabled-user';
  }

  const isTeamOwner = !!teams
    ?.find(({ id }) => id === teamId)
    ?.members.some(member => member.userId === userId && member.role === ROLES.teamOwner);

  return isTeamOwner ? 'enabled' : 'disabled-team';
}

/**
 * Para onde vai o site no Transferir (E3.5.2): o de equipe vai para a conta da pessoa (`user`), sem
 * escolher nada; o pessoal vai para a equipe escolhida (`team`). Decide a mensagem e o select.
 */
export function getTransferTarget(website?: { teamId?: string | null }): 'user' | 'team' {
  return website?.teamId ? 'user' : 'team';
}
