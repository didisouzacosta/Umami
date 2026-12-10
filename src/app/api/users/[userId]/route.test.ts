import { beforeEach, expect, test, vi } from 'vitest';
import type { z } from 'zod';
import { parseRequest } from '@/lib/request';
import { canUpdateUser } from '@/permissions';
import {
  deleteMagicLinkTokens,
  getUser,
  getUserByEmail,
  getUserByUsername,
  updateUser,
} from '@/queries/prisma';
import { POST } from './route';

vi.mock('@/lib/request', () => ({ parseRequest: vi.fn() }));
vi.mock('@/permissions', () => ({
  canDeleteUser: vi.fn(),
  canUpdateUser: vi.fn(),
  canViewUser: vi.fn(),
}));
vi.mock('@/queries/prisma', () => ({
  deleteMagicLinkTokens: vi.fn(),
  deleteUser: vi.fn(),
  getUser: vi.fn(),
  getUserByEmail: vi.fn(),
  getUserByUsername: vi.fn(),
  updateUser: vi.fn(async (_id: string, data: any) => data),
}));

const ADMIN = { id: 'admin-1', isAdmin: true };
const SELF = { id: 'user-1', isAdmin: false };

// Runs the schema the route hands to parseRequest, so the request validation is tested too.
function postAs(user: { id: string; isAdmin: boolean }, body: Record<string, any>) {
  vi.mocked(parseRequest).mockImplementation(async (_request: Request, schema: z.ZodType) => {
    const result = schema.safeParse(body);

    return result.success
      ? ({ auth: { user }, body: result.data, error: null } as any)
      : ({ error: () => Response.json({ error: 'bad-request' }, { status: 400 }) } as any);
  });

  return POST(new Request('http://localhost/api/users/user-1', { method: 'POST' }), {
    params: Promise.resolve({ userId: 'user-1' }),
  });
}

beforeEach(() => {
  vi.mocked(updateUser)
    .mockReset()
    .mockImplementation(async (_id: string, data: any) => data);
  vi.mocked(deleteMagicLinkTokens).mockClear();
  vi.mocked(getUserByEmail).mockReset().mockResolvedValue(null);
  vi.mocked(getUserByUsername).mockReset().mockResolvedValue(null);
  vi.mocked(canUpdateUser).mockReset().mockResolvedValue(true);
  vi.mocked(getUser).mockResolvedValue({ id: 'user-1', username: 'user' } as any);
});

// UMI-4.6: não há senha para trocar, nem pelo admin. Um password no corpo é ignorado.
test('nobody sets a password through the user-management endpoint', async () => {
  for (const user of [SELF, ADMIN]) {
    vi.mocked(updateUser).mockClear();

    const response = await postAs(user, { password: 'new-password' });

    expect(response.status).toBe(200);
    expect(updateUser).toHaveBeenCalledWith('user-1', {});
  }
});

// Decisão 15: só o admin troca o e-mail de alguém.
test('an admin can change the email of a user', async () => {
  const response = await postAs(ADMIN, { email: ' Maria@Example.com ' });

  expect(response.status).toBe(200);
  expect(getUserByEmail).toHaveBeenCalledWith('Maria@Example.com', { showDeleted: true });
  expect(updateUser).toHaveBeenCalledWith('user-1', { email: 'Maria@Example.com' });
});

test('a user cannot change their own email', async () => {
  const response = await postAs(SELF, { email: 'other@example.com' });

  expect(response.status).toBe(200);
  expect(updateUser).toHaveBeenCalledWith('user-1', {});
  expect(getUserByEmail).not.toHaveBeenCalled();
});

test('a user cannot change their own name or role', async () => {
  await postAs(SELF, { username: 'boss', role: 'admin' });

  expect(updateUser).toHaveBeenCalledWith('user-1', {});
});

test('an admin can change the name and role', async () => {
  await postAs(ADMIN, { username: 'Maria', role: 'view-only' });

  expect(updateUser).toHaveBeenCalledWith('user-1', { username: 'maria', role: 'view-only' });
});

test('the email must be valid', async () => {
  for (const email of ['', 'not-an-email', 'a@b', `${'a'.repeat(250)}@example.com`, null]) {
    const response = await postAs(ADMIN, { email });

    expect(response.status).toBe(400);
  }

  expect(updateUser).not.toHaveBeenCalled();
});

test('an email that belongs to someone else is rejected', async () => {
  vi.mocked(getUserByEmail).mockResolvedValue({ id: 'someone-else' } as any);

  const response = await postAs(ADMIN, { email: 'taken@example.com' });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'email-already-in-use', message: 'Email already in use' },
  });
  expect(updateUser).not.toHaveBeenCalled();
});

test('keeping the same email is not a conflict', async () => {
  vi.mocked(getUserByEmail).mockResolvedValue({ id: 'user-1' } as any);

  const response = await postAs(ADMIN, { email: 'maria@example.com' });

  expect(response.status).toBe(200);
  expect(updateUser).toHaveBeenCalledWith('user-1', { email: 'maria@example.com' });
});

test('only those who can update the user reach it', async () => {
  vi.mocked(canUpdateUser).mockResolvedValue(false);

  const response = await postAs(SELF, { email: 'x@example.com' });

  expect(response.status).toBe(401);
  expect(updateUser).not.toHaveBeenCalled();
});

test('an unknown user is not found', async () => {
  vi.mocked(getUser).mockResolvedValueOnce(null);

  const response = await postAs(ADMIN, { email: 'x@example.com' });

  expect(response.status).toBe(404);
  expect(updateUser).not.toHaveBeenCalled();
});

// Links já enviados ao e-mail antigo não podem continuar valendo depois da troca.
test('changing the email drops the magic links sent to the old address', async () => {
  vi.mocked(getUser).mockResolvedValueOnce({ id: 'user-1', email: 'old@example.com' } as any);

  await postAs(ADMIN, { email: 'New@Example.com' });

  expect(deleteMagicLinkTokens).toHaveBeenCalledWith('user-1');
});

test('saving the same email keeps pending magic links', async () => {
  vi.mocked(getUser).mockResolvedValueOnce({ id: 'user-1', email: 'same@example.com' } as any);

  await postAs(ADMIN, { email: ' Same@Example.com ', username: 'user' });

  expect(deleteMagicLinkTokens).not.toHaveBeenCalled();
});

test('a unique-index race on the email answers 400, not 500', async () => {
  vi.mocked(updateUser).mockRejectedValueOnce(
    Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['email'] },
    }),
  );

  const response = await postAs(ADMIN, { email: 'race@example.com' });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'email-already-in-use', message: 'Email already in use' },
  });
  expect(deleteMagicLinkTokens).not.toHaveBeenCalled();
});
