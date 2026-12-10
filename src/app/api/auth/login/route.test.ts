import { expect, test } from 'vitest';
import { POST } from './route';

// UMI-4.3: password sign-in no longer exists. The app signs in with a magic link; scripts use an
// API key.
test('POST responds 410 Gone whatever the body', async () => {
  for (const body of [JSON.stringify({ username: 'admin', password: 'umami' }), '', 'not json']) {
    const response = await POST(
      new Request('http://localhost/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
      }),
    );

    expect(response.status).toBe(410);
    await expect(response.json()).resolves.toEqual({
      error: {
        message: 'Password sign-in was removed. Sign in with a magic link, or use an API key.',
        code: 'password-login-removed',
        status: 410,
      },
    });
  }
});
