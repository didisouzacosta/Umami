import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  consumeMagicLink: vi.fn(),
  getUser: vi.fn(),
  getAllUserTeams: vi.fn(),
  hasDefaultPassword: vi.fn(),
  findTwoFactorAuth: vi.fn(),
  createSecureToken: vi.fn(),
  secret: vi.fn(),
  hash: vi.fn(),
  saveAuth: vi.fn(),
  redis: { enabled: false },
  isTwoFactorConfigured: vi.fn(),
  getTwoFactorRequiredReason: vi.fn(),
  addTeamBillingStatus: vi.fn(),
}));

vi.mock('@/lib/magic-link', () => ({
  consumeMagicLink: mocks.consumeMagicLink,
}));

vi.mock('@/queries/prisma', () => ({
  getAllUserTeams: mocks.getAllUserTeams,
  getUser: mocks.getUser,
}));

vi.mock('@/lib/password', () => ({
  hasDefaultPassword: mocks.hasDefaultPassword,
}));

vi.mock('@/lib/prisma', () => ({
  default: {
    client: {
      twoFactorAuth: {
        findUnique: mocks.findTwoFactorAuth,
      },
    },
  },
}));

vi.mock('@/lib/jwt', () => ({
  createSecureToken: mocks.createSecureToken,
}));

vi.mock('@/lib/crypto', () => ({
  hash: mocks.hash,
  secret: mocks.secret,
}));

vi.mock('@/lib/auth', () => ({
  saveAuth: mocks.saveAuth,
}));

vi.mock('@/lib/redis', () => ({
  default: mocks.redis,
}));

vi.mock('@/lib/two-factor/crypto', () => ({
  getTwoFactorConfigurationError: () => ({
    code: 'two-factor-error-not-configured',
    message: 'TWO_FACTOR_ENCRYPTION_KEY is missing or invalid',
  }),
  isTwoFactorConfigured: mocks.isTwoFactorConfigured,
}));

vi.mock('@/lib/two-factor/policy', () => ({
  getTwoFactorRequiredReason: mocks.getTwoFactorRequiredReason,
}));

vi.mock('@/lib/load', () => ({
  addTeamBillingStatus: mocks.addTeamBillingStatus,
}));

import { POST } from './route';

const TOKEN = 'A'.repeat(43);
const createdAt = new Date('2026-08-01T00:00:00.000Z');

function post(body: unknown) {
  return POST(
    new Request('http://localhost/api/auth/magic-link/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

let logs: ReturnType<typeof vi.spyOn>[];

beforeEach(() => {
  for (const mock of Object.values(mocks)) {
    if (typeof mock === 'function') {
      mock.mockReset();
    }
  }
  mocks.redis.enabled = false;
  delete process.env.CLOUD_MODE;

  mocks.consumeMagicLink.mockResolvedValue({
    id: 'user-1',
    username: 'alice',
    role: 'admin',
    email: 'alice@example.com',
    createdAt,
    twoFactorRequired: false,
  });
  mocks.getUser.mockResolvedValue({
    id: 'user-1',
    username: 'alice',
    password: 'hashed-password',
    role: 'admin',
    createdAt,
  });
  mocks.hasDefaultPassword.mockReturnValue(false);
  mocks.findTwoFactorAuth.mockResolvedValue(null);
  mocks.isTwoFactorConfigured.mockReturnValue(true);
  mocks.getTwoFactorRequiredReason.mockResolvedValue(null);
  mocks.getAllUserTeams.mockResolvedValue([]);
  mocks.addTeamBillingStatus.mockResolvedValue([{ id: 'team-1', name: 'Team', logoUrl: null }]);
  mocks.hash.mockReturnValue('pwd-fingerprint');
  mocks.secret.mockReturnValue('app-secret');
  mocks.createSecureToken.mockReturnValue('full-auth-token');
  mocks.saveAuth.mockResolvedValue('redis-auth-token');

  logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map(method =>
    vi.spyOn(console, method).mockImplementation(() => undefined),
  );
});

afterEach(() => {
  for (const spy of logs) {
    spy.mockRestore();
  }
});

test('POST consumes the token from the body', async () => {
  await post({ token: TOKEN });

  expect(mocks.consumeMagicLink).toHaveBeenCalledWith(TOKEN);
  expect(mocks.getUser).toHaveBeenCalledWith('user-1', { includePassword: true });
});

test('POST answers an invalid, expired or used token with the same generic 401', async () => {
  // consumeMagicLink returns null for all three; the response must not tell them apart.
  mocks.consumeMagicLink.mockResolvedValue(null);

  const responses = await Promise.all([
    post({ token: TOKEN }),
    post({ token: 'B'.repeat(43) }),
    post({ token: 'short' }),
  ]);
  const bodies = await Promise.all(responses.map(response => response.json()));

  for (const [index, response] of responses.entries()) {
    expect(response.status).toBe(401);
    expect(bodies[index]).toEqual({
      error: { message: 'Unauthorized', code: 'magic-link-invalid', status: 401 },
    });
  }
  expect(mocks.createSecureToken).not.toHaveBeenCalled();
  expect(mocks.saveAuth).not.toHaveBeenCalled();
});

test('POST answers with the same 401 when the user disappears after the token is consumed', async () => {
  mocks.getUser.mockResolvedValue(null);

  const response = await post({ token: TOKEN });

  expect(response.status).toBe(401);
  await expect(response.json()).resolves.toEqual({
    error: { message: 'Unauthorized', code: 'magic-link-invalid', status: 401 },
  });
  expect(mocks.createSecureToken).not.toHaveBeenCalled();
});

test.each([
  ['a missing token', {}],
  ['an empty token', { token: '' }],
  ['a non-string token', { token: 42 }],
  ['an oversized token', { token: 'A'.repeat(1024) }],
  ['a body that is not JSON', 'not json'],
])('POST rejects %s with 400 without consuming anything', async (_, body) => {
  const response = await post(body);

  expect(response.status).toBe(400);
  expect(mocks.consumeMagicLink).not.toHaveBeenCalled();
});

test('POST returns a partial token when the user has TOTP enabled', async () => {
  // The session only opens after the TOTP step (/api/2fa/verify).
  mocks.findTwoFactorAuth.mockResolvedValue({ userId: 'user-1', isEnabled: true });
  mocks.createSecureToken.mockReturnValue('partial-token');

  const response = await post({ token: TOKEN });

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual({
    requiresTwoFactor: true,
    partialToken: 'partial-token',
  });
  expect(mocks.findTwoFactorAuth).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  expect(mocks.createSecureToken).toHaveBeenCalledTimes(1);
  expect(mocks.createSecureToken).toHaveBeenCalledWith(
    { userId: 'user-1', type: 'partial-auth' },
    'app-secret',
    { expiresIn: '5m' },
  );
  expect(mocks.saveAuth).not.toHaveBeenCalled();
});

test('POST returns a configuration error when TOTP is enabled but unavailable', async () => {
  mocks.findTwoFactorAuth.mockResolvedValue({ userId: 'user-1', isEnabled: true });
  mocks.isTwoFactorConfigured.mockReturnValue(false);

  const response = await post({ token: TOKEN });

  expect(response.status).toBe(503);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'two-factor-error-not-configured' },
  });
  expect(mocks.createSecureToken).not.toHaveBeenCalled();
});

test('POST returns the session and the user, in the login format, without TOTP', async () => {
  const response = await post({ token: TOKEN });

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual({
    token: 'full-auth-token',
    user: {
      id: 'user-1',
      username: 'alice',
      role: 'admin',
      createdAt: createdAt.toISOString(),
      isAdmin: true,
      passwordChangeRequired: false,
      teams: [{ id: 'team-1', name: 'Team', logoUrl: null }],
    },
  });
  expect(mocks.hash).toHaveBeenCalledWith('hashed-password');
  expect(mocks.createSecureToken).toHaveBeenCalledWith(
    { userId: 'user-1', role: 'admin', pwd: 'pwd-fingerprint' },
    'app-secret',
  );
  expect(mocks.getAllUserTeams).toHaveBeenCalledWith('user-1');
});

test('POST keeps telling the app when the user still has the default password', async () => {
  mocks.hasDefaultPassword.mockReturnValue(true);

  const response = await post({ token: TOKEN });

  expect(mocks.hasDefaultPassword).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'user-1', password: 'hashed-password' }),
  );
  await expect(response.json()).resolves.toMatchObject({
    user: { passwordChangeRequired: true },
  });
});

test('POST flags non-admin users as such', async () => {
  mocks.getUser.mockResolvedValue({
    id: 'user-2',
    username: 'bob',
    password: 'hashed-password',
    role: 'user',
    createdAt,
  });

  const response = await post({ token: TOKEN });

  await expect(response.json()).resolves.toMatchObject({
    user: { id: 'user-2', username: 'bob', role: 'user', isAdmin: false },
  });
});

test('POST stores the session in Redis when it is enabled', async () => {
  mocks.redis.enabled = true;

  const response = await post({ token: TOKEN });

  expect(mocks.saveAuth).toHaveBeenCalledWith({
    userId: 'user-1',
    role: 'admin',
    pwd: 'pwd-fingerprint',
  });
  expect(mocks.createSecureToken).not.toHaveBeenCalled();
  await expect(response.json()).resolves.toMatchObject({ token: 'redis-auth-token' });
});

test('POST limits the session to 2FA setup when 2FA is required but not set up', async () => {
  mocks.getTwoFactorRequiredReason.mockResolvedValue('user');

  const response = await post({ token: TOKEN });

  expect(response.status).toBe(200);
  expect(mocks.getTwoFactorRequiredReason).toHaveBeenCalledWith('user-1');
  expect(mocks.createSecureToken).toHaveBeenCalledWith(
    { userId: 'user-1', role: 'admin', pwd: 'pwd-fingerprint', twoFactorSetup: true },
    'app-secret',
  );
});

test('POST does not restrict the session when 2FA cannot be configured', async () => {
  // Without an encryption key users cannot set up 2FA, so restricting them would lock them out.
  mocks.isTwoFactorConfigured.mockReturnValue(false);
  mocks.getTwoFactorRequiredReason.mockResolvedValue('global');

  await post({ token: TOKEN });

  expect(mocks.createSecureToken).toHaveBeenCalledWith(
    { userId: 'user-1', role: 'admin', pwd: 'pwd-fingerprint' },
    'app-secret',
  );
});

test('POST skips the 2FA checks in cloud mode, like the login did', async () => {
  process.env.CLOUD_MODE = '1';

  try {
    await post({ token: TOKEN });
  } finally {
    delete process.env.CLOUD_MODE;
  }

  expect(mocks.findTwoFactorAuth).not.toHaveBeenCalled();
  expect(mocks.getTwoFactorRequiredReason).not.toHaveBeenCalled();
  expect(mocks.createSecureToken).toHaveBeenCalledWith(
    { userId: 'user-1', role: 'admin', pwd: 'pwd-fingerprint' },
    'app-secret',
  );
});

test('POST never logs the token', async () => {
  await post({ token: TOKEN });
  mocks.consumeMagicLink.mockResolvedValue(null);
  await post({ token: TOKEN });

  for (const spy of logs) {
    expect(JSON.stringify(spy.mock.calls)).not.toContain(TOKEN);
  }
});
