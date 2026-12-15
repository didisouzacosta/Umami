import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { ACCOUNT_KEY, getTeamItems, getTeamMenuSelection, leaveTeam } from './teamMenu';

// E1.2.3 (UMR-180): o menu de troca de time do breadcrumb (L5.2).
const removeItem = vi.fn();
vi.mock('@/lib/storage', () => ({ removeItem: (key: string) => removeItem(key) }));

beforeEach(() => removeItem.mockClear());

describe('seleção', () => {
  it('sem time, o ✓ fica em Minha conta', () => {
    expect(getTeamMenuSelection(undefined)).toEqual([ACCOUNT_KEY]);
    expect(getTeamMenuSelection('')).toEqual([ACCOUNT_KEY]);
  });

  it('dentro de um time, o ✓ fica no time', () => {
    expect(getTeamMenuSelection('t1')).toEqual(['t1']);
  });
});

describe('lista de times', () => {
  it('cada time vai para /teams/{id}; o de pagamento em atraso aparece apagado', () => {
    const items = getTeamItems(
      [
        { id: 't1', name: 'Marketing' },
        { id: 't2', name: 'Produto', billingStatus: 'past_due' },
      ],
      url => url,
    );
    expect(items).toEqual([
      { id: 't1', name: 'Marketing', href: '/teams/t1', isDimmed: false },
      { id: 't2', name: 'Produto', href: '/teams/t2', isDimmed: true },
    ]);
  });

  it('no Cloud, o endereço do time leva o domínio do Cloud', () => {
    const [item] = getTeamItems([{ id: 't1', name: 'A' }], url => `https://cloud${url}`);
    expect(item.href).toBe('https://cloud/teams/t1');
  });

  it('sem times, a lista fica vazia', () => {
    expect(getTeamItems(undefined, url => url)).toEqual([]);
  });
});

describe('Minha conta', () => {
  it('esquece o último time e volta para o início', () => {
    const push = vi.fn();
    const assign = vi.fn();
    leaveTeam({ cloudMode: false, push, assign });
    expect(removeItem).toHaveBeenCalledWith(LAST_TEAM_CONFIG);
    expect(push).toHaveBeenCalledWith('/');
    expect(assign).not.toHaveBeenCalled();
  });

  it('no Cloud, recarrega a página no início', () => {
    const push = vi.fn();
    const assign = vi.fn();
    leaveTeam({ cloudMode: true, push, assign });
    expect(removeItem).toHaveBeenCalledWith(LAST_TEAM_CONFIG);
    expect(assign).toHaveBeenCalledWith('/');
    expect(push).not.toHaveBeenCalled();
  });
});
