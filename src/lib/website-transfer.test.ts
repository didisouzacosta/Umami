// Quem pode transferir um site (E3.5.1, UMR-196). A regra é a de antes do redesign, tirada do
// `WebsiteData` e do `WebsiteTransferForm` sem mudar o comportamento.
import { describe, expect, it } from 'vitest';
import { ROLES } from '@/lib/constants';
import { getTransferState, getTransferTarget, getTransferTeams } from '@/lib/website-transfer';

const ME = 'user-me';
const OTHER = 'user-other';

const team = (id: string, role: string, userId = ME) => ({
  id,
  name: `Equipe ${id}`,
  members: [
    { userId, role },
    { userId: OTHER, role: ROLES.teamOwner },
  ],
});

const owner = team('a', ROLES.teamOwner);
const manager = team('b', ROLES.teamManager);
const member = team('c', ROLES.teamMember);
const viewOnly = team('d', ROLES.teamViewOnly);
const foreign = { id: 'e', name: 'Equipe e', members: [{ userId: OTHER, role: ROLES.teamOwner }] };

describe('getTransferState', () => {
  it('no admin, a linha não aparece', () => {
    expect(getTransferState({ isAdmin: true, teams: [owner], userId: ME })).toBe('hidden');
    expect(getTransferState({ isAdmin: true, teamId: owner.id, teams: [owner], userId: ME })).toBe(
      'hidden',
    );
  });

  describe('site pessoal (sem equipe na URL)', () => {
    it('proprietário de alguma equipe pode transferir', () => {
      expect(getTransferState({ isAdmin: false, teams: [member, owner], userId: ME })).toBe(
        'enabled',
      );
    });

    it('gerente de alguma equipe pode transferir', () => {
      expect(getTransferState({ isAdmin: false, teams: [manager], userId: ME })).toBe('enabled');
    });

    it('só membro, só leitura ou sem equipes: desabilitado com o motivo da pessoa', () => {
      expect(getTransferState({ isAdmin: false, teams: [member, viewOnly], userId: ME })).toBe(
        'disabled-user',
      );
      expect(getTransferState({ isAdmin: false, teams: [], userId: ME })).toBe('disabled-user');
    });

    it('o papel de outra pessoa na equipe não conta', () => {
      expect(getTransferState({ isAdmin: false, teams: [foreign], userId: ME })).toBe(
        'disabled-user',
      );
    });

    it('equipes ainda carregando: desabilitado', () => {
      expect(getTransferState({ isAdmin: false, teams: undefined, userId: ME })).toBe(
        'disabled-user',
      );
    });
  });

  describe('site de equipe (equipe na URL)', () => {
    it('o proprietário da equipe pode transferir', () => {
      expect(
        getTransferState({ isAdmin: false, teamId: owner.id, teams: [owner], userId: ME }),
      ).toBe('enabled');
    });

    it('o gerente da equipe não pode: desabilitado com o motivo da equipe', () => {
      expect(
        getTransferState({ isAdmin: false, teamId: manager.id, teams: [manager], userId: ME }),
      ).toBe('disabled-team');
    });

    it('membro da equipe também não', () => {
      expect(
        getTransferState({ isAdmin: false, teamId: member.id, teams: [member], userId: ME }),
      ).toBe('disabled-team');
    });

    it('ser proprietário de outra equipe não basta', () => {
      expect(
        getTransferState({
          isAdmin: false,
          teamId: manager.id,
          teams: [owner, manager],
          userId: ME,
        }),
      ).toBe('disabled-team');
    });

    it('equipe fora da lista, ou equipes ainda carregando: desabilitado', () => {
      expect(getTransferState({ isAdmin: false, teamId: 'zzz', teams: [owner], userId: ME })).toBe(
        'disabled-team',
      );
      expect(
        getTransferState({ isAdmin: false, teamId: owner.id, teams: undefined, userId: ME }),
      ).toBe('disabled-team');
    });
  });
});

describe('getTransferTeams', () => {
  it('só as equipes em que a pessoa é proprietária ou gerente, na ordem da lista', () => {
    expect(
      getTransferTeams({ teams: [member, owner, foreign, viewOnly, manager], userId: ME }),
    ).toEqual([owner, manager]);
  });

  it('sem equipes, ou ainda carregando: lista vazia', () => {
    expect(getTransferTeams({ teams: [], userId: ME })).toEqual([]);
    expect(getTransferTeams({ teams: undefined, userId: ME })).toEqual([]);
  });
});

describe('getTransferTarget', () => {
  it('site de equipe vai para a conta da pessoa, sem escolher equipe', () => {
    expect(getTransferTarget({ teamId: 'team-1' })).toBe('user');
  });

  it('site pessoal vai para uma equipe escolhida', () => {
    expect(getTransferTarget({ teamId: null })).toBe('team');
    expect(getTransferTarget({ teamId: undefined })).toBe('team');
    expect(getTransferTarget({ teamId: '' })).toBe('team');
  });

  it('enquanto o site carrega, fica como pessoal (o envio só manda a equipe se houver userId)', () => {
    expect(getTransferTarget(undefined)).toBe('team');
  });
});
