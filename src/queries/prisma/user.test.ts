import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  createUser,
  deleteMagicLinkTokens,
  deleteUser,
  getUserByEmail,
  getUserByUsername,
  updateUser,
  updateUserEmail,
} from './user';

const {
  findUniqueMock,
  updateMock,
  createMock,
  deleteMock,
  tokenDeleteManyMock,
  websiteFindManyMock,
  websiteUpdateManyMock,
  teamFindManyMock,
  reportDeleteManyMock,
  transactionMock,
  deleteWebsiteMock,
} = vi.hoisted(() => ({
  findUniqueMock: vi.fn(),
  updateMock: vi.fn(),
  createMock: vi.fn(),
  deleteMock: vi.fn(),
  tokenDeleteManyMock: vi.fn(),
  websiteFindManyMock: vi.fn(),
  websiteUpdateManyMock: vi.fn(),
  teamFindManyMock: vi.fn(),
  reportDeleteManyMock: vi.fn(),
  transactionMock: vi.fn(),
  deleteWebsiteMock: vi.fn(),
}));

vi.mock('@/lib/prisma', () => {
  const none = () => vi.fn().mockResolvedValue([]);

  return {
    default: {
      client: {
        user: {
          findUnique: findUniqueMock,
          update: updateMock,
          create: createMock,
          delete: deleteMock,
        },
        magicLinkToken: { deleteMany: tokenDeleteManyMock },
        website: {
          findMany: websiteFindManyMock,
          updateMany: websiteUpdateManyMock,
        },
        team: { findMany: teamFindManyMock, deleteMany: vi.fn() },
        teamUser: { deleteMany: vi.fn() },
        link: { findMany: none(), updateMany: vi.fn(), deleteMany: vi.fn() },
        pixel: { findMany: none(), updateMany: vi.fn(), deleteMany: vi.fn() },
        board: { findMany: none(), deleteMany: vi.fn() },
        share: { deleteMany: vi.fn() },
        report: { deleteMany: reportDeleteManyMock },
      },
      transaction: transactionMock,
    },
  };
});

vi.mock('./website', () => ({ deleteWebsite: deleteWebsiteMock }));

vi.mock('@/lib/redis', () => ({ default: { enabled: false } }));

describe('getUserByUsername', () => {
  beforeEach(() => {
    findUniqueMock.mockReset();
    findUniqueMock.mockResolvedValue(null);
  });

  test('normalizes usernames to lowercase before lookup', async () => {
    await getUserByUsername('KaKi87', { includePassword: true });

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        username: 'kaki87',
        deletedAt: null,
      },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        role: true,
        createdAt: true,
        twoFactorRequired: true,
      },
    });
  });

  test('can include deleted users while still lowercasing the username', async () => {
    await getUserByUsername('KaKi87', { showDeleted: true });

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        username: 'kaki87',
      },
      select: {
        id: true,
        username: true,
        email: true,
        password: false,
        role: true,
        createdAt: true,
        twoFactorRequired: true,
      },
    });
  });
});

describe('getUserByEmail', () => {
  beforeEach(() => {
    findUniqueMock.mockReset();
    findUniqueMock.mockResolvedValue(null);
  });

  test('busca pelo e-mail normalizado, sem usuários apagados', async () => {
    await getUserByEmail('  Pessoa@Exemplo.COM ');

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: {
        email: 'pessoa@exemplo.com',
        deletedAt: null,
      },
      select: {
        id: true,
        username: true,
        email: true,
        password: false,
        role: true,
        createdAt: true,
        twoFactorRequired: true,
      },
    });
  });

  test('aceita as mesmas opções da busca por nome', async () => {
    await getUserByEmail('pessoa@exemplo.com', { includePassword: true, showDeleted: true });

    expect(findUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: 'pessoa@exemplo.com' },
        select: expect.objectContaining({ password: true }),
      }),
    );
  });

  test('devolve o usuário encontrado', async () => {
    const user = { id: 'u1', username: 'pessoa', role: 'admin' };
    findUniqueMock.mockResolvedValue(user);

    await expect(getUserByEmail('pessoa@exemplo.com')).resolves.toBe(user);
  });

  test('e-mail vazio não consulta o banco', async () => {
    await expect(getUserByEmail('   ')).resolves.toBeNull();

    expect(findUniqueMock).not.toHaveBeenCalled();
  });
});

describe('updateUserEmail', () => {
  beforeEach(() => {
    updateMock.mockReset();
    updateMock.mockResolvedValue({ id: 'u1' });
  });

  test('grava o e-mail em minúsculas', async () => {
    await updateUserEmail('u1', ' Pessoa@Exemplo.COM ');

    expect(updateMock).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { email: 'pessoa@exemplo.com' },
      select: { id: true, username: true, email: true },
    });
  });

  test('null ou vazio apaga o e-mail', async () => {
    await updateUserEmail('u1', null);
    await updateUserEmail('u1', '  ');

    expect(updateMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ data: { email: null } }),
    );
    expect(updateMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ data: { email: null } }),
    );
  });
});

describe('normalização do e-mail na escrita', () => {
  beforeEach(() => {
    updateMock.mockReset();
    createMock.mockReset();
  });

  test('createUser grava o e-mail em minúsculas', async () => {
    await createUser({
      id: 'u1',
      username: 'pessoa',
      password: 'hash',
      role: 'user',
      email: 'Pessoa@Exemplo.COM',
    });

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ email: 'pessoa@exemplo.com' }),
      }),
    );
  });

  test('createUser sem e-mail não inventa um', async () => {
    await createUser({ id: 'u1', username: 'pessoa', password: 'hash', role: 'user' });

    expect(createMock.mock.calls[0][0].data).not.toHaveProperty('email');
  });

  test('updateUser grava o e-mail em minúsculas', async () => {
    await updateUser('u1', { email: 'Pessoa@Exemplo.COM', username: 'pessoa' });

    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { email: 'pessoa@exemplo.com', username: 'pessoa' },
      }),
    );
  });

  test('updateUser normaliza também a forma { set }', async () => {
    await updateUser('u1', { email: { set: 'Pessoa@Exemplo.COM' } });

    expect(updateMock.mock.calls[0][0].data).toEqual({ email: 'pessoa@exemplo.com' });
  });

  // UMI-4.6: a lista e a edição de usuários mostram o e-mail; o hash da senha nunca sai.
  test('createUser e updateUser devolvem o e-mail, sem a senha', async () => {
    await createUser({ id: 'u1', username: 'pessoa', password: 'hash', role: 'user' });
    await updateUser('u1', { username: 'pessoa' });

    for (const { select } of [createMock.mock.calls[0][0], updateMock.mock.calls[0][0]]) {
      expect(select).toMatchObject({ id: true, username: true, email: true, role: true });
      expect(select).not.toHaveProperty('password');
    }
  });

  test('updateUser sem e-mail não mexe no campo', async () => {
    await updateUser('u1', { username: 'pessoa' });

    expect(updateMock.mock.calls[0][0].data).toEqual({ username: 'pessoa' });
  });
});

function resetDeleteUserMocks() {
  for (const mock of [
    updateMock,
    deleteMock,
    tokenDeleteManyMock,
    websiteUpdateManyMock,
    reportDeleteManyMock,
    deleteWebsiteMock,
  ]) {
    mock.mockReset();
  }

  websiteFindManyMock.mockReset().mockResolvedValue([]);
  teamFindManyMock.mockReset().mockResolvedValue([]);
  transactionMock.mockReset().mockResolvedValue([]);
}

// UMI-44: sites de equipe têm só teamId, e deleteWebsite é quem conhece todos os dados do site.
describe('deleteUser fora do CLOUD_MODE', () => {
  beforeEach(() => {
    vi.stubEnv('CLOUD_MODE', '');
    resetDeleteUserMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('busca os sites do usuário e os das equipes de que ele é dono', async () => {
    teamFindManyMock.mockResolvedValue([{ id: 't1' }, { id: 't2' }]);

    await deleteUser('u1');

    expect(teamFindManyMock).toHaveBeenCalledWith({
      where: { members: { some: { userId: 'u1', role: 'team-owner' } } },
    });
    expect(websiteFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { OR: [{ userId: 'u1' }, { teamId: { in: ['t1', 't2'] } }] },
      }),
    );
  });

  test('apaga cada site com deleteWebsite antes de apagar o usuário', async () => {
    websiteFindManyMock.mockResolvedValue([{ id: 'pessoal' }, { id: 'da-equipe' }]);

    await deleteUser('u1');

    expect(deleteWebsiteMock.mock.calls).toEqual([['pessoal'], ['da-equipe']]);
    expect(deleteMock).toHaveBeenCalledWith({ where: { id: 'u1' } });
    expect(deleteWebsiteMock.mock.invocationCallOrder[1]).toBeLessThan(
      transactionMock.mock.invocationCallOrder[0],
    );
  });

  test('se um site falhar, o usuário não é apagado', async () => {
    websiteFindManyMock.mockResolvedValue([{ id: 'pessoal' }]);
    deleteWebsiteMock.mockRejectedValue(new Error('falhou'));

    await expect(deleteUser('u1')).rejects.toThrow('falhou');

    expect(transactionMock).not.toHaveBeenCalled();
  });

  test('apaga os relatórios do usuário em sites que continuam', async () => {
    await deleteUser('u1');

    expect(reportDeleteManyMock).toHaveBeenCalledWith({ where: { userId: 'u1' } });
  });
});

describe('deleteUser em CLOUD_MODE', () => {
  beforeEach(() => {
    vi.stubEnv('CLOUD_MODE', '1');
    resetDeleteUserMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('só marca como apagados os sites do próprio usuário', async () => {
    teamFindManyMock.mockResolvedValue([{ id: 't1' }]);
    websiteFindManyMock.mockResolvedValue([{ id: 'pessoal' }]);

    await deleteUser('u1');

    expect(websiteFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u1' } }),
    );
    expect(websiteUpdateManyMock).toHaveBeenCalledWith({
      data: { deletedAt: expect.any(Date) },
      where: { id: { in: ['pessoal'] } },
    });
    expect(deleteWebsiteMock).not.toHaveBeenCalled();
  });

  test('libera o e-mail do usuário apagado', async () => {
    await deleteUser('u1');

    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u1' },
        data: expect.objectContaining({ email: null }),
      }),
    );
  });

  test('apaga os tokens do Magic Link do usuário', async () => {
    await deleteUser('u1');

    expect(tokenDeleteManyMock).toHaveBeenCalledWith({ where: { userId: 'u1' } });
  });
});

describe('deleteMagicLinkTokens', () => {
  test('apaga os tokens ainda não usados do usuário', async () => {
    tokenDeleteManyMock.mockReset().mockResolvedValue({ count: 2 });

    await deleteMagicLinkTokens('u1');

    expect(tokenDeleteManyMock).toHaveBeenCalledWith({ where: { userId: 'u1', usedAt: null } });
  });
});
