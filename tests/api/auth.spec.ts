import { expect, test } from './fixtures';
import { plantMagicLinkToken, signIn, verifyMagicLink } from './helpers/auth';
import { createUser, deleteUser } from './helpers/entities';

test.describe('Auth', () => {
  test('POST /api/auth/login answers 410: password sign-in was removed', async ({ api, seed }) => {
    const withBody = await api.post('/api/auth/login', {
      username: seed.admin.username,
      password: 'umami',
    });
    const empty = await api.post('/api/auth/login', {});

    expect(withBody.status).toBe(410);
    expect(withBody.body.error).toMatchObject({ code: 'password-login-removed', status: 410 });
    expect(withBody.body).not.toHaveProperty('token');
    expect(empty.status).toBe(410);
  });

  test('POST /api/auth/magic-link answers the same for known and unknown e-mails', async ({
    api,
    admin,
  }) => {
    // Only the response is under test. Outside production the link may really be issued (and
    // logged), which invalidates that user's other links, so ask for a throwaway user rather
    // than a seeded one whose planted tokens other specs spend.
    const created = await createUser(admin);

    try {
      const known = await api.post('/api/auth/magic-link', { email: created.email });
      const unknown = await api.post('/api/auth/magic-link', {
        email: 'nobody-here@example.test',
        locale: 'pt-BR',
      });

      expect(known.status).toBe(200);
      expect(known.body).toEqual({ ok: true });
      expect(unknown.status).toBe(200);
      expect(unknown.body).toEqual(known.body);
    } finally {
      await deleteUser(admin, created.id);
    }
  });

  test('POST /api/auth/magic-link validates the body without echoing it', async ({ api }) => {
    const missing = await api.post('/api/auth/magic-link', {});
    const invalid = await api.post('/api/auth/magic-link', { email: 'not-an-email' });

    expect(missing.status).toBe(400);
    expect(missing.body.error).toMatchObject({ code: 'bad-request', status: 400 });
    expect(invalid.status).toBe(400);
    expect(invalid.text).not.toContain('not-an-email');
  });

  test('POST /api/auth/magic-link/verify opens a session once per token', async ({ api, seed }) => {
    const token = plantMagicLinkToken(seed.user.id);
    const response = await verifyMagicLink(api, token);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      token: expect.any(String),
      user: {
        id: seed.user.id,
        username: seed.user.username,
        role: 'user',
        createdAt: expect.any(String),
        isAdmin: false,
        teams: expect.any(Array),
      },
    });
    expect(response.body).not.toHaveProperty('requiresTwoFactor');
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordChangeRequired');
    expect(response.body.user.teams.map((t: any) => t.id)).toContain(seed.team.id);

    const me = await api.bearer(response.body.token).get('/api/me');

    expect(me.status).toBe(200);
    expect(me.body.user).toMatchObject({ id: seed.user.id, username: seed.user.username });

    // Single use: the same link cannot open a second session.
    const reused = await verifyMagicLink(api, token);

    expect(reused.status).toBe(401);
    expect(reused.body.error).toMatchObject({ code: 'magic-link-invalid', status: 401 });
  });

  test('POST /api/auth/magic-link/verify rejects expired, unknown and malformed tokens', async ({
    api,
    seed,
  }) => {
    const expired = await verifyMagicLink(
      api,
      plantMagicLinkToken(seed.user.id, { expiresInMs: -60_000 }),
    );
    // Right format, never issued.
    const unknown = await verifyMagicLink(api, 'A'.repeat(43));
    // Wrong format: refused before the database, with the same answer.
    const malformed = await verifyMagicLink(api, 'short');
    const empty = await api.post('/api/auth/magic-link/verify', { token: '' });
    const missing = await api.post('/api/auth/magic-link/verify', {});

    // Expired, unknown and malformed tokens get the same answer.
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('magic-link-invalid');
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(expired.body);
    expect(malformed.status).toBe(401);
    expect(malformed.body).toEqual(expired.body);
    expect(empty.status).toBe(400);
    expect(missing.status).toBe(400);
  });

  test('the built-in admin claimed ADMIN_EMAIL on its first Magic Link sign-in', async ({
    admin,
    seed,
  }) => {
    // migrations/01_init creates the admin without an e-mail; global setup's first sign-in
    // took the first-access path (UMI-4.2) and recorded the stack's ADMIN_EMAIL.
    const me = await admin.get('/api/me');

    expect(me.status).toBe(200);
    expect(me.body.user).toMatchObject({ id: seed.admin.id, email: seed.admin.email });
  });

  test('POST /api/auth/verify returns the current session', async ({ admin, user, seed }) => {
    const response = await admin.post('/api/auth/verify');
    const asUser = await user.post('/api/auth/verify');

    expect(response.status).toBe(200);
    // The body is the flat user record plus its teams.
    expect(response.body).toMatchObject({
      id: seed.admin.id,
      username: seed.admin.username,
      role: 'admin',
      createdAt: expect.any(String),
      isAdmin: true,
      twoFactorRequired: expect.any(Boolean),
      teams: expect.any(Array),
    });
    expect(response.body).not.toHaveProperty('password');
    expect(asUser.status).toBe(200);
    expect(asUser.body.id).toBe(seed.user.id);
    expect(asUser.body.teams.map((t: any) => t.id)).toContain(seed.team.id);
  });

  test('POST /api/auth/verify rejects anonymous, invalid and API key callers', async ({
    api,
    apiKey,
  }) => {
    const anonymous = await api.post('/api/auth/verify');
    const garbage = await api.bearer('not-a-token').post('/api/auth/verify');
    const viaApiKey = await apiKey.post('/api/auth/verify');

    expect(anonymous.status).toBe(401);
    expect(garbage.status).toBe(401);
    // API keys are blocked on /api/auth/*.
    expect(viaApiKey.status).toBe(401);
  });

  test('POST /api/auth/logout acknowledges the logout', async ({ api, seed }) => {
    // Use a dedicated session so the shared worker tokens are never touched.
    const token = await signIn(api, seed.viewer.id);
    const response = await api.bearer(token).post('/api/auth/logout');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    // Without Redis the stateless token remains valid, so no follow-up 401 is asserted.
  });

  test('POST /api/auth/logout requires a session', async ({ api, apiKey }) => {
    const anonymous = await api.post('/api/auth/logout');
    const viaApiKey = await apiKey.post('/api/auth/logout');

    expect(anonymous.status).toBe(401);
    expect(viaApiKey.status).toBe(401);
  });
});
