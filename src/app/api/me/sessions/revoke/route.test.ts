import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  parseRequest: vi.fn(),
  updateUser: vi.fn(),
  randomPasswordHash: vi.fn(),
  redis: { enabled: false, client: { del: vi.fn() } },
}));

vi.mock('@/lib/request', () => ({ parseRequest: mocks.parseRequest }));
vi.mock('@/lib/password', () => ({ randomPasswordHash: mocks.randomPasswordHash }));
vi.mock('@/lib/redis', () => ({ default: mocks.redis }));
vi.mock('@/queries/prisma/user', () => ({ updateUser: mocks.updateUser }));

import { POST } from './route';

function revoke() {
  return POST(new Request('http://localhost/api/me/sessions/revoke', { method: 'POST' }));
}

beforeEach(() => {
  mocks.parseRequest.mockReset();
  mocks.updateUser.mockReset();
  mocks.randomPasswordHash.mockReset();
  mocks.redis.enabled = false;
  mocks.redis.client.del.mockReset();

  mocks.parseRequest.mockResolvedValue({
    auth: { user: { id: 'user-1' }, authKey: undefined },
    error: undefined,
  });
  mocks.randomPasswordHash.mockReturnValue('new-random-hash');
  mocks.updateUser.mockResolvedValue({ id: 'user-1' });
});

// UMI-4.6: "Sair de todos os aparelhos". O JWT carrega a impressão do password (`pwd`):
// um valor novo derruba todas as sessões do usuário, inclusive a atual.
test('POST replaces the password with a new random value for the signed-in user', async () => {
  const response = await revoke();

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true });
  expect(mocks.updateUser).toHaveBeenCalledWith('user-1', { password: 'new-random-hash' });
  expect(mocks.randomPasswordHash).toHaveBeenCalledTimes(1);
});

test('POST does not hand out a new session token', async () => {
  const data = await (await revoke()).json();

  expect(data).not.toHaveProperty('token');
});

test('POST takes no body: the user is always the one signed in', async () => {
  await revoke();

  expect(mocks.parseRequest).toHaveBeenCalledWith(expect.any(Request));
  expect(mocks.parseRequest.mock.calls[0]).toHaveLength(1);
});

test('POST also drops the current Redis session when Redis is on', async () => {
  mocks.redis.enabled = true;
  mocks.parseRequest.mockResolvedValue({
    auth: { user: { id: 'user-1' }, authKey: 'auth:current' },
    error: undefined,
  });

  await revoke();

  expect(mocks.redis.client.del).toHaveBeenCalledWith('auth:current');
});

test('POST returns the auth error untouched', async () => {
  const unauthorized = Response.json({ error: 'Unauthorized' }, { status: 401 });
  mocks.parseRequest.mockResolvedValue({ error: () => unauthorized });

  const response = await revoke();

  expect(response.status).toBe(401);
  expect(mocks.updateUser).not.toHaveBeenCalled();
});

test('POST refuses a share-only request with no user', async () => {
  mocks.parseRequest.mockResolvedValue({ auth: { user: null, shareToken: {} }, error: undefined });

  const response = await revoke();

  expect(response.status).toBe(401);
  expect(mocks.updateUser).not.toHaveBeenCalled();
});
