import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Prisma } from '@/generated/prisma/client';
import { consumeMagicLinkTokenHash, issueMagicLinkToken } from './store';

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  count: vi.fn(),
  deleteMany: vi.fn(),
  updateMany: vi.fn(),
  create: vi.fn(),
  updateManyAndReturn: vi.fn(),
}));

const tx = {
  magicLinkToken: {
    count: mocks.count,
    deleteMany: mocks.deleteMany,
    updateMany: mocks.updateMany,
    create: mocks.create,
  },
};

vi.mock('@/lib/prisma', () => ({
  default: {
    transaction: mocks.transaction,
    client: { magicLinkToken: { updateManyAndReturn: mocks.updateManyAndReturn } },
  },
}));

const NOW = new Date('2026-12-09T12:00:00Z');
const MINUTE = 60 * 1000;
const HASH = 'f'.repeat(64);
const conflict = (code: string) => Object.assign(new Error(code), { code });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.transaction.mockImplementation(fn => fn(tx));
  mocks.count.mockResolvedValue(0);
});

describe('issueMagicLinkToken', () => {
  test('roda numa transação serializável (o limite não deixa passar pedidos simultâneos)', async () => {
    await expect(issueMagicLinkToken('u1', HASH, NOW)).resolves.toBe(true);

    expect(mocks.transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  });

  test('conta, limpa, invalida e grava, nessa ordem e com as condições certas', async () => {
    await issueMagicLinkToken('u1', HASH, NOW);
    const windowStart = new Date(NOW.getTime() - 15 * MINUTE);

    expect(mocks.count).toHaveBeenCalledWith({
      where: { userId: 'u1', createdAt: { gt: windowStart } },
    });
    // Só apaga o que já saiu da janela e já expirou: nunca um link que ainda vale.
    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'u1', createdAt: { lt: windowStart }, expiresAt: { lte: NOW } },
    });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1', usedAt: null, expiresAt: { gt: NOW } },
      data: { expiresAt: NOW },
    });
    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        id: expect.any(String),
        userId: 'u1',
        tokenHash: HASH,
        expiresAt: new Date(NOW.getTime() + 15 * MINUTE),
        createdAt: NOW,
      },
    });
    expect(mocks.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.create.mock.invocationCallOrder[0],
    );
  });

  test('no limite, não invalida nem grava nada', async () => {
    mocks.count.mockResolvedValue(3);

    await expect(issueMagicLinkToken('u1', HASH, NOW)).resolves.toBe(false);

    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  test('repete depois de um conflito de serialização', async () => {
    mocks.transaction.mockRejectedValueOnce(conflict('P2034')).mockImplementationOnce(fn => fn(tx));

    await expect(issueMagicLinkToken('u1', HASH, NOW)).resolves.toBe(true);
    expect(mocks.transaction).toHaveBeenCalledTimes(2);
  });

  test('sob disputa persistente, não emite (falha fechada)', async () => {
    mocks.transaction.mockRejectedValue(conflict('P2034'));

    await expect(issueMagicLinkToken('u1', HASH, NOW)).resolves.toBe(false);
    expect(mocks.transaction).toHaveBeenCalledTimes(3);
  });

  test('outros erros sobem para quem chama', async () => {
    mocks.transaction.mockRejectedValue(new Error('connection refused'));

    await expect(issueMagicLinkToken('u1', HASH, NOW)).rejects.toThrow('connection refused');
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
  });
});

describe('consumeMagicLinkTokenHash', () => {
  test('gasta o token numa instrução só, condicionada a não usado e não expirado', async () => {
    mocks.updateManyAndReturn.mockResolvedValue([{ userId: 'u1' }]);

    await expect(consumeMagicLinkTokenHash(HASH, NOW)).resolves.toBe('u1');
    expect(mocks.updateManyAndReturn).toHaveBeenCalledWith({
      where: { tokenHash: HASH, usedAt: null, expiresAt: { gt: NOW } },
      data: { usedAt: NOW },
      select: { userId: true },
    });
  });

  test('sem linha atualizada, null', async () => {
    mocks.updateManyAndReturn.mockResolvedValue([]);

    await expect(consumeMagicLinkTokenHash(HASH, NOW)).resolves.toBeNull();
  });
});
