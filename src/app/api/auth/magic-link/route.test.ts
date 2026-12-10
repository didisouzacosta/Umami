import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  requestMagicLink: vi.fn(),
  currentMailEnvironment: vi.fn(),
}));

vi.mock('next/server', () => ({
  after: mocks.after,
}));

vi.mock('@/lib/magic-link', () => ({
  requestMagicLink: mocks.requestMagicLink,
}));

vi.mock('@/lib/mail', () => ({
  currentMailEnvironment: mocks.currentMailEnvironment,
}));

import { POST } from './route';

const environment = { vars: {}, bindings: {}, production: true };

function post(body: unknown) {
  return POST(
    new Request('http://localhost/api/auth/magic-link', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

/** Roda o que a rota deixou para depois da resposta, como o `after()` faria. */
async function runScheduled() {
  for (const [task] of mocks.after.mock.calls) {
    await task();
  }
}

let logs: ReturnType<typeof vi.spyOn>[];

beforeEach(() => {
  mocks.after.mockReset();
  mocks.requestMagicLink.mockReset();
  mocks.requestMagicLink.mockResolvedValue({ ok: true });
  mocks.currentMailEnvironment.mockReset();
  mocks.currentMailEnvironment.mockReturnValue(environment);
  logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map(method =>
    vi.spyOn(console, method).mockImplementation(() => undefined),
  );
});

afterEach(() => {
  for (const spy of logs) {
    spy.mockRestore();
  }
});

test('POST responds 200 with the same body for any well-formed email', async () => {
  // The route cannot know whether the account exists: the lookup only runs after the response.
  const known = await post({ email: 'alice@example.com', locale: 'pt-BR' });
  const unknown = await post({ email: 'nobody@example.com', locale: 'pt-BR' });

  expect(known.status).toBe(200);
  expect(unknown.status).toBe(200);
  const knownBody = await known.text();
  expect(knownBody).toBe(await unknown.text());
  expect(JSON.parse(knownBody)).toEqual({ ok: true });
  expect([...known.headers]).toEqual([...unknown.headers]);
});

test('POST responds before the link is requested and requests it in the background', async () => {
  // A request that never settles must not hold the response: latency would reveal the account.
  mocks.requestMagicLink.mockReturnValue(new Promise(() => undefined));

  const response = await post({ email: 'alice@example.com', locale: 'pt-BR' });

  expect(response.status).toBe(200);
  expect(mocks.requestMagicLink).not.toHaveBeenCalled();
  expect(mocks.after).toHaveBeenCalledTimes(1);

  void mocks.after.mock.calls[0][0]();

  expect(mocks.requestMagicLink).toHaveBeenCalledWith('alice@example.com', 'pt-BR', environment);
});

test('POST reads the mail environment while the request is still open', async () => {
  await post({ email: 'alice@example.com' });

  expect(mocks.currentMailEnvironment).toHaveBeenCalledTimes(1);
  await runScheduled();
  expect(mocks.currentMailEnvironment).toHaveBeenCalledTimes(1);
});

test('POST accepts a request without a locale', async () => {
  const response = await post({ email: 'alice@example.com' });

  expect(response.status).toBe(200);
  await runScheduled();
  expect(mocks.requestMagicLink).toHaveBeenCalledWith('alice@example.com', undefined, environment);
});

test('POST trims the email before requesting the link', async () => {
  const response = await post({ email: '  Alice@Example.com ' });

  expect(response.status).toBe(200);
  await runScheduled();
  expect(mocks.requestMagicLink).toHaveBeenCalledWith('Alice@Example.com', undefined, environment);
});

test.each([
  ['a missing email', {}],
  ['an empty email', { email: '' }],
  ['a non-string email', { email: 42 }],
  ['an email without @', { email: 'alice.example.com' }],
  ['an email over 255 characters', { email: `${'a'.repeat(250)}@example.com` }],
  ['a header injection', { email: 'alice@example.com\r\nbcc: eve@example.com' }],
  ['a non-string locale', { email: 'alice@example.com', locale: 7 }],
  ['an oversized locale', { email: 'alice@example.com', locale: 'x'.repeat(64) }],
  ['a body that is not JSON', 'not json'],
])('POST rejects %s with a generic 400 and requests nothing', async (_, body) => {
  const response = await post(body);

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toEqual({
    error: { message: 'Bad request', code: 'bad-request', status: 400 },
  });
  expect(mocks.after).not.toHaveBeenCalled();
  expect(mocks.requestMagicLink).not.toHaveBeenCalled();
});

test('POST never logs the email', async () => {
  await post({ email: 'alice@example.com', locale: 'pt-BR' });
  await post({ email: 'not-an-email' });
  await runScheduled();

  for (const spy of logs) {
    expect(JSON.stringify(spy.mock.calls)).not.toContain('alice@example.com');
    expect(JSON.stringify(spy.mock.calls)).not.toContain('not-an-email');
  }
});
