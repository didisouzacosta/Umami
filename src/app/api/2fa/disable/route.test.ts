import { beforeEach, expect, test, vi } from 'vitest';
import type { z } from 'zod';

const mocks = vi.hoisted(() => ({
  parseRequest: vi.fn(),
  isTwoFactorConfigured: vi.fn(),
  decryptSecret: vi.fn(),
  reserveAttempt: vi.fn(),
  resetRateLimit: vi.fn(),
  claimOtp: vi.fn(),
  verifyTotp: vi.fn(),
  findAppSetting: vi.fn(),
  findUser: vi.fn(),
  findTeamUsers: vi.fn(),
  findTeams: vi.fn(),
  findTwoFactorAuth: vi.fn(),
  deleteTwoFactorAuth: vi.fn(),
  deleteBackupCodes: vi.fn(),
}));

vi.mock('@/lib/request', () => ({
  parseRequest: mocks.parseRequest,
}));

vi.mock('@/lib/prisma', () => ({
  default: {
    client: {
      appSetting: { findUnique: mocks.findAppSetting },
      user: { findUnique: mocks.findUser },
      teamUser: { findMany: mocks.findTeamUsers },
      team: { findMany: mocks.findTeams },
      twoFactorAuth: { findUnique: mocks.findTwoFactorAuth },
    },
    transaction: async (callback: (tx: any) => Promise<void>) =>
      callback({
        twoFactorAuth: { delete: mocks.deleteTwoFactorAuth },
        twoFactorBackupCode: { deleteMany: mocks.deleteBackupCodes },
      }),
  },
}));

vi.mock('@/lib/two-factor/crypto', () => ({
  decryptSecret: mocks.decryptSecret,
  getTwoFactorConfigurationError: () => ({
    code: 'two-factor-error-not-configured',
    message: 'TWO_FACTOR_ENCRYPTION_KEY is missing or invalid',
  }),
  isTwoFactorConfigured: mocks.isTwoFactorConfigured,
}));

vi.mock('@/lib/two-factor/rate-limit', () => ({
  reserveAttempt: mocks.reserveAttempt,
  resetRateLimit: mocks.resetRateLimit,
}));

vi.mock('@/lib/two-factor/replay-prevention', () => ({
  claimOtp: mocks.claimOtp,
}));

vi.mock('@/lib/two-factor/totp', () => ({
  verifyTotp: mocks.verifyTotp,
}));

import { POST } from './route';

// Runs the schema the route hands to parseRequest, so the request validation is tested too.
function mockRequest(body: unknown) {
  mocks.parseRequest.mockImplementation(async (_request: Request, schema: z.ZodType) => {
    const result = schema.safeParse(body);

    return result.success
      ? { auth: { user: { id: 'user-1' } }, body: result.data, error: undefined }
      : { error: () => Response.json({ error: 'bad-request' }, { status: 400 }) };
  });
}

function disable() {
  return POST(new Request('http://localhost/api/2fa/disable', { method: 'POST' }));
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv('CLOUD_MODE', '');

  for (const mock of Object.values(mocks)) {
    mock.mockReset();
  }

  mockRequest({ token: '123456' });
  mocks.isTwoFactorConfigured.mockReturnValue(true);
  mocks.findAppSetting.mockResolvedValue(null);
  mocks.findUser.mockResolvedValue({ twoFactorRequired: false });
  mocks.findTeamUsers.mockResolvedValue([]);
  mocks.findTeams.mockResolvedValue([]);
  mocks.findTwoFactorAuth.mockResolvedValue({ userId: 'user-1', isEnabled: true, secret: 'enc' });
  mocks.decryptSecret.mockReturnValue('plain-secret');
  mocks.reserveAttempt.mockResolvedValue({ allowed: true });
  mocks.verifyTotp.mockResolvedValue(true);
  mocks.claimOtp.mockResolvedValue(true);
});

test('POST returns a configuration error after validating the caller', async () => {
  mocks.isTwoFactorConfigured.mockReturnValue(false);

  const response = await disable();

  expect(mocks.parseRequest).toHaveBeenCalled();
  await expect(response.json()).resolves.toMatchObject({
    error: {
      code: 'two-factor-error-not-configured',
    },
  });
  expect(response.status).toBe(503);
});

// UMI-4.6 (decisão 14): sem senha, o código TOTP é a prova de posse.
test('POST disables 2FA with only the authenticator code', async () => {
  const response = await disable();

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true });
  expect(mocks.verifyTotp).toHaveBeenCalledWith('123456', 'plain-secret');
  expect(mocks.claimOtp).toHaveBeenCalledWith('user-1', '123456');
  expect(mocks.deleteTwoFactorAuth).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  expect(mocks.deleteBackupCodes).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  expect(mocks.resetRateLimit).toHaveBeenCalledWith('user-1');
});

test('POST no longer accepts or needs a password', async () => {
  mockRequest({ password: 'whatever', token: '123456' });

  const response = await disable();

  expect(response.status).toBe(200);
  const [, schema] = mocks.parseRequest.mock.calls[0];
  expect(schema.safeParse({ password: 'x', token: '123456' }).data).toEqual({ token: '123456' });
});

test('POST rejects a request without a six-digit code', async () => {
  for (const body of [{}, { token: '12345' }, { token: '1234567' }, { password: 'only' }]) {
    mockRequest(body);

    const response = await disable();

    expect(response.status).toBe(400);
  }

  expect(mocks.deleteTwoFactorAuth).not.toHaveBeenCalled();
});

test('POST rejects a wrong code and keeps 2FA on', async () => {
  mocks.verifyTotp.mockResolvedValue(false);

  const response = await disable();

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'two-factor-error-invalid-code' },
  });
  expect(mocks.deleteTwoFactorAuth).not.toHaveBeenCalled();
  expect(mocks.resetRateLimit).not.toHaveBeenCalled();
});

test('POST counts attempts before checking the code', async () => {
  mocks.reserveAttempt.mockResolvedValue({ allowed: false, lockedUntil: 123 });

  const response = await disable();

  expect(response.status).toBe(429);
  expect(mocks.verifyTotp).not.toHaveBeenCalled();
  expect(mocks.deleteTwoFactorAuth).not.toHaveBeenCalled();
});

test('POST rejects a code that was already used', async () => {
  mocks.claimOtp.mockResolvedValue(false);

  const response = await disable();

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'two-factor-error-code-used' },
  });
  expect(mocks.deleteTwoFactorAuth).not.toHaveBeenCalled();
});

test('POST refuses when 2FA is required for the user', async () => {
  mocks.findUser.mockResolvedValue({ twoFactorRequired: true });

  const response = await disable();

  expect(response.status).toBe(403);
  expect(mocks.verifyTotp).not.toHaveBeenCalled();
  expect(mocks.deleteTwoFactorAuth).not.toHaveBeenCalled();
});

test('POST tells the user when 2FA is not enabled', async () => {
  mocks.findTwoFactorAuth.mockResolvedValue(null);

  const response = await disable();

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'two-factor-error-not-enabled' },
  });
});
