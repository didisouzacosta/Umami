import { expect, test } from './fixtures';
import { signIn } from './helpers/auth';
import { UNKNOWN_UUID } from './helpers/constants';
import { uniqueEmail, uniqueName } from './helpers/entities';

test.describe('Users', () => {
  test.describe.configure({ mode: 'serial' });

  const username = uniqueName('user');
  const email = uniqueEmail();
  let userId = '';

  test.afterAll(async ({ admin }) => {
    if (userId) {
      await admin.del(`/api/users/${userId}`);
    }
  });

  test('POST /api/users creates a user from a name and an e-mail', async ({ admin }) => {
    const response = await admin.post('/api/users', {
      username: username.toUpperCase(),
      email: `  ${email.toUpperCase()} `,
      role: 'user',
    });

    expect(response.status).toBe(200);
    // Usernames and e-mails are stored lowercased (and e-mails trimmed).
    expect(response.body).toMatchObject({ username, email, role: 'user' });
    expect(response.body).not.toHaveProperty('password');

    userId = response.body.id;
  });

  test('POST /api/users rejects duplicates and invalid bodies', async ({ admin }) => {
    const duplicate = await admin.post('/api/users', {
      username,
      email: uniqueEmail(),
      role: 'user',
    });
    const duplicateEmail = await admin.post('/api/users', {
      username: uniqueName('user'),
      email,
      role: 'user',
    });
    const missingEmail = await admin.post('/api/users', {
      username: uniqueName('user'),
      role: 'user',
    });
    const badEmail = await admin.post('/api/users', {
      username: uniqueName('user'),
      email: 'not-an-email',
      role: 'user',
    });
    const badRole = await admin.post('/api/users', {
      username: uniqueName('user'),
      email: uniqueEmail(),
      role: 'superuser',
    });

    expect(duplicate.status).toBe(400);
    expect(duplicate.body.error.message).toBe('User already exists');
    expect(duplicateEmail.status).toBe(400);
    expect(duplicateEmail.body.error.code).toBe('email-already-in-use');
    expect(missingEmail.status).toBe(400);
    expect(badEmail.status).toBe(400);
    expect(badRole.status).toBe(400);
  });

  test('POST /api/users requires an admin session', async ({ api, user, apiKey }) => {
    const body = { username: uniqueName('user'), email: uniqueEmail(), role: 'user' };

    expect((await api.post('/api/users', body)).status).toBe(401);
    expect((await user.post('/api/users', body)).status).toBe(401);
    // API keys are blocked on /api/users even for admins.
    expect((await apiKey.post('/api/users', body)).status).toBe(401);
  });

  test('GET /api/users/{userId} returns a user', async ({ admin, api, viewer }) => {
    const response = await admin.get(`/api/users/${userId}`);
    const self = await api.bearer(await signIn(api, userId)).get(`/api/users/${userId}`);
    const denied = await viewer.get(`/api/users/${userId}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: userId, username, email, role: 'user' });
    expect(response.body).not.toHaveProperty('password');
    expect(self.status).toBe(200);
    expect(denied.status).toBe(401);
  });

  test('POST /api/users/{userId} lets admins update role and e-mail', async ({ admin }) => {
    const newEmail = uniqueEmail();
    const response = await admin.post(`/api/users/${userId}`, {
      role: 'view-only',
      email: newEmail,
    });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: userId,
      username,
      email: newEmail,
      role: 'view-only',
    });

    const invalid = await admin.post(`/api/users/${userId}`, { email: 'not-an-email' });

    expect(invalid.status).toBe(400);

    await admin.post(`/api/users/${userId}`, { email, role: 'user' });
  });

  test('POST /api/users/{userId} ignores role and e-mail changes from non-admins', async ({
    user,
    seed,
  }) => {
    const response = await user.post(`/api/users/${seed.user.id}`, {
      role: 'admin',
      email: uniqueEmail(),
    });

    expect(response.status).toBe(200);
    expect(response.body.role).toBe('user');
    // Only an admin changes e-mails, the user's own included (decision 15).
    expect(response.body.email).toBe(seed.user.email);
  });

  test('POST /api/users/{userId} rejects unknown users and other users', async ({
    admin,
    user,
  }) => {
    const unknown = await admin.post(`/api/users/${UNKNOWN_UUID}`, { role: 'user' });
    const denied = await user.post(`/api/users/${userId}`, { username: uniqueName('user') });

    expect(unknown.status).toBe(404);
    expect(denied.status).toBe(401);
  });

  test('GET /api/users/{userId}/websites lists a user websites', async ({
    admin,
    user,
    viewer,
    seed,
  }) => {
    const response = await admin.get(`/api/users/${seed.user.id}/websites`);
    const self = await user.get(`/api/users/${seed.user.id}/websites`, {
      params: { includeTeams: 'true' },
    });
    const denied = await viewer.get(`/api/users/${seed.user.id}/websites`);

    expect(response.status).toBe(200);
    expect(response.body.data.map((w: any) => w.id)).toContain(seed.website2.id);
    expect(self.status).toBe(200);
    expect(self.body.data.map((w: any) => w.id)).toContain(seed.website2.id);
    expect(denied.status).toBe(401);
  });

  test('GET /api/users/{userId}/teams lists a user teams', async ({
    admin,
    user,
    viewer,
    seed,
  }) => {
    const response = await admin.get(`/api/users/${seed.user.id}/teams`);
    const self = await user.get(`/api/users/${seed.user.id}/teams`);
    const denied = await viewer.get(`/api/users/${seed.user.id}/teams`);

    expect(response.status).toBe(200);
    expect(response.body.data.map((t: any) => t.id)).toContain(seed.team.id);
    expect(self.status).toBe(200);
    expect(denied.status).toBe(401);
  });

  test('DELETE /api/users/{userId} deletes a user', async ({ admin, user, seed }) => {
    const denied = await user.del(`/api/users/${userId}`);
    const self = await admin.del(`/api/users/${seed.admin.id}`);
    const response = await admin.del(`/api/users/${userId}`);

    expect(denied.status).toBe(401);
    expect(self.status).toBe(400);
    expect(self.body.error.message).toBe('You cannot delete yourself.');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });

    userId = '';
  });
});
