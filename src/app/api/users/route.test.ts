import { beforeEach, expect, test, vi } from 'vitest';
import type { z } from 'zod';

const mocks = vi.hoisted(() => ({
  parseRequest: vi.fn(),
  canCreateUser: vi.fn(),
  createUser: vi.fn(),
  getUserByUsername: vi.fn(),
  getUserByEmail: vi.fn(),
  randomPasswordHash: vi.fn(),
}));

vi.mock('@/lib/request', () => ({ parseRequest: mocks.parseRequest }));
vi.mock('@/permissions', () => ({ canCreateUser: mocks.canCreateUser }));
vi.mock('@/lib/password', () => ({ randomPasswordHash: mocks.randomPasswordHash }));
vi.mock('@/queries/prisma', () => ({
  createUser: mocks.createUser,
  getUserByUsername: mocks.getUserByUsername,
  getUserByEmail: mocks.getUserByEmail,
}));

import { POST } from './route';

const ADMIN = { id: 'admin-1', isAdmin: true };

// Runs the schema the route hands to parseRequest, so the request validation is tested too.
function mockRequest(body: unknown, user = ADMIN) {
  mocks.parseRequest.mockImplementation(async (_request: Request, schema: z.ZodType) => {
    const result = schema.safeParse(body);

    return result.success
      ? { auth: { user }, body: result.data, error: undefined }
      : { error: () => Response.json({ error: 'bad-request' }, { status: 400 }) };
  });
}

function create(body: unknown, user = ADMIN) {
  mockRequest(body, user);

  return POST(new Request('http://localhost/api/users', { method: 'POST' }));
}

beforeEach(() => {
  for (const mock of Object.values(mocks)) {
    mock.mockReset();
  }

  mocks.canCreateUser.mockResolvedValue(true);
  mocks.getUserByUsername.mockResolvedValue(null);
  mocks.getUserByEmail.mockResolvedValue(null);
  mocks.randomPasswordHash.mockReturnValue('random-bcrypt-hash');
  mocks.createUser.mockImplementation(async ({ id, username, role, email }) => ({
    id,
    username,
    role,
    email,
  }));
});

// UMI-4.6 (decisões 6 e 7): criar usuário pede nome e e-mail; a senha é aleatória.
test('POST creates a user from name and email with a random password', async () => {
  const response = await create({ username: 'Maria', email: ' Maria@Example.com ', role: 'user' });

  expect(response.status).toBe(200);
  expect(mocks.createUser).toHaveBeenCalledWith({
    id: expect.any(String),
    username: 'maria',
    email: 'Maria@Example.com',
    password: 'random-bcrypt-hash',
    role: 'user',
  });
  expect(mocks.randomPasswordHash).toHaveBeenCalledTimes(1);
  await expect(response.json()).resolves.not.toHaveProperty('password');
});

test('POST keeps a supplied id', async () => {
  const id = '6f2c1a52-9d6f-4f8e-a5a5-6b1d1c0a9f10';

  await create({ id, username: 'maria', email: 'maria@example.com', role: 'admin' });

  expect(mocks.createUser).toHaveBeenCalledWith(expect.objectContaining({ id, role: 'admin' }));
});

test('POST ignores a password sent by an old client', async () => {
  await create({
    username: 'maria',
    email: 'maria@example.com',
    password: 'chosen-password',
    role: 'user',
  });

  expect(mocks.createUser).toHaveBeenCalledWith(
    expect.objectContaining({ password: 'random-bcrypt-hash' }),
  );
});

test('POST requires a valid email', async () => {
  for (const email of [undefined, '', 'not-an-email', 'a@b', `${'a'.repeat(250)}@example.com`]) {
    const response = await create({ username: 'maria', email, role: 'user' });

    expect(response.status).toBe(400);
  }

  expect(mocks.createUser).not.toHaveBeenCalled();
});

test('POST requires a name and a role', async () => {
  expect((await create({ email: 'maria@example.com', role: 'user' })).status).toBe(400);
  expect((await create({ username: 'maria', email: 'maria@example.com' })).status).toBe(400);
  expect(mocks.createUser).not.toHaveBeenCalled();
});

test('POST is only for those who can create users', async () => {
  mocks.canCreateUser.mockResolvedValue(false);

  const response = await create(
    { username: 'maria', email: 'maria@example.com', role: 'admin' },
    { id: 'user-1', isAdmin: false },
  );

  expect(response.status).toBe(401);
  expect(mocks.createUser).not.toHaveBeenCalled();
});

test('POST rejects a name that is already taken', async () => {
  mocks.getUserByUsername.mockResolvedValue({ id: 'other' });

  const response = await create({ username: 'maria', email: 'maria@example.com', role: 'user' });

  expect(response.status).toBe(400);
  expect(mocks.getUserByUsername).toHaveBeenCalledWith('maria', { showDeleted: true });
  expect(mocks.createUser).not.toHaveBeenCalled();
});

test('POST rejects an email that is already in use', async () => {
  mocks.getUserByEmail.mockResolvedValue({ id: 'other' });

  const response = await create({ username: 'maria', email: 'maria@example.com', role: 'user' });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'email-already-in-use', message: 'Email already in use' },
  });
  expect(mocks.getUserByEmail).toHaveBeenCalledWith('maria@example.com', { showDeleted: true });
  expect(mocks.createUser).not.toHaveBeenCalled();
});

test('POST answers 400 when a concurrent create wins the unique index', async () => {
  mocks.createUser.mockRejectedValueOnce(
    Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['email'] },
    }),
  );

  const response = await create({ username: 'maria', email: 'maria@example.com', role: 'user' });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'email-already-in-use', message: 'Email already in use' },
  });
});

test('POST maps a username race to the username message', async () => {
  mocks.createUser.mockRejectedValueOnce(
    Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['username'] },
    }),
  );

  const response = await create({ username: 'maria', email: 'maria@example.com', role: 'user' });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { message: 'User already exists' },
  });
});

test('POST does not swallow other database errors', async () => {
  mocks.createUser.mockRejectedValueOnce(new Error('connection lost'));

  await expect(
    create({ username: 'maria', email: 'maria@example.com', role: 'user' }),
  ).rejects.toThrow('connection lost');
});
