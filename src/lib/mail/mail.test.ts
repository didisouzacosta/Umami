import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  currentMailEnvironment,
  type MailEnvironment,
  type MailMessage,
  resolveMailProvider,
  sendMail,
} from './index';
import { mailProviders } from './providers';

const message: MailMessage = {
  to: 'pessoa@exemplo.com',
  subject: 'Seu código de acesso',
  text: 'Código: 123456',
  html: '<p>Código: <strong>123456</strong></p>',
  tag: 'login-code',
};

function mailerBinding(result: unknown = { ok: true, id: 'm1' }) {
  return { send: vi.fn().mockResolvedValue(result) };
}

function emailBinding() {
  return { send: vi.fn().mockResolvedValue({ messageId: 'e1' }) };
}

function env(partial: Partial<MailEnvironment> = {}): MailEnvironment {
  return { bindings: {}, vars: {}, production: true, ...partial };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('resolveMailProvider', () => {
  test('uses the shared Mailer when the MAILER binding exists', () => {
    expect(resolveMailProvider(env({ bindings: { MAILER: mailerBinding() } }))?.name).toBe(
      'mailer',
    );
  });

  test('prefers the Mailer over the Email Service binding', () => {
    const provider = resolveMailProvider(
      env({
        bindings: { MAILER: mailerBinding(), EMAIL: emailBinding() },
        vars: { MAIL_FROM: 'Umami <umami@exemplo.com>' },
      }),
    );

    expect(provider?.name).toBe('mailer');
  });

  test('uses the Email Service binding when there is no Mailer and MAIL_FROM is set', () => {
    const provider = resolveMailProvider(
      env({ bindings: { EMAIL: emailBinding() }, vars: { MAIL_FROM: 'umami@exemplo.com' } }),
    );

    expect(provider?.name).toBe('cloudflare');
  });

  test('is not configured with the Email Service binding but no valid MAIL_FROM', () => {
    expect(resolveMailProvider(env({ bindings: { EMAIL: emailBinding() } }))).toBeNull();
    expect(
      resolveMailProvider(
        env({ bindings: { EMAIL: emailBinding() }, vars: { MAIL_FROM: 'nada' } }),
      ),
    ).toBeNull();
  });

  test('falls back to the console log only outside production', () => {
    expect(resolveMailProvider(env({ production: false }))?.name).toBe('log');
    expect(resolveMailProvider(env({ production: true }))).toBeNull();
  });

  test('never logs messages in production, even when MAIL_PROVIDER asks for it', () => {
    expect(resolveMailProvider(env({ vars: { MAIL_PROVIDER: 'log' } }))).toBeNull();
  });

  test('honours an explicit MAIL_PROVIDER', () => {
    const bindings = { MAILER: mailerBinding(), EMAIL: emailBinding() };
    const vars = { MAIL_FROM: 'umami@exemplo.com' };

    expect(
      resolveMailProvider(env({ bindings, vars: { ...vars, MAIL_PROVIDER: 'cloudflare' } }))?.name,
    ).toBe('cloudflare');
    expect(
      resolveMailProvider(env({ production: false, bindings, vars: { MAIL_PROVIDER: 'log' } }))
        ?.name,
    ).toBe('log');
  });

  test('is not configured when MAIL_PROVIDER names a provider without its binding', () => {
    expect(resolveMailProvider(env({ vars: { MAIL_PROVIDER: 'mailer' } }))).toBeNull();
    expect(resolveMailProvider(env({ vars: { MAIL_PROVIDER: 'carrier-pigeon' } }))).toBeNull();
  });
});

test('warns about an unknown MAIL_PROVIDER without logging anything personal', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

  expect(resolveMailProvider(env({ vars: { MAIL_PROVIDER: 'mailler' } }))).toBeNull();
  expect(warn).toHaveBeenCalledWith('[mail] unknown MAIL_PROVIDER', { value: 'mailler' });
});

describe('sendMail', () => {
  test('turns a provider error into send_failed without logging the message', async () => {
    const MAILER = { send: vi.fn().mockRejectedValue(new Error('boom pessoa@exemplo.com')) };
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(sendMail(message, env({ bindings: { MAILER } }))).resolves.toEqual({
      ok: false,
      code: 'send_failed',
    });

    const logged = JSON.stringify(error.mock.calls);
    expect(logged).not.toContain(message.to);
    expect(logged).not.toContain(message.subject);
    expect(logged).not.toContain('123456');
  });

  test('rejects malformed recipients and header injection before calling a provider', async () => {
    const MAILER = mailerBinding();
    const target = env({ bindings: { MAILER } });

    for (const bad of [
      { ...message, to: 'sem-arroba' },
      { ...message, to: 'a@b.com\r\nBcc: x@y.com' },
      { ...message, subject: 'Oi\r\nBcc: x@y.com' },
      { ...message, subject: '' },
      { ...message, text: '' },
      { ...message, tag: 'Login Code' },
    ]) {
      await expect(sendMail(bad, target)).resolves.toEqual({ ok: false, code: 'invalid_message' });
    }

    expect(MAILER.send).not.toHaveBeenCalled();
  });

  test('reports not_configured when no provider is available', async () => {
    await expect(sendMail(message, env())).resolves.toEqual({ ok: false, code: 'not_configured' });
  });
});

describe('currentMailEnvironment', () => {
  const CONTEXT = Symbol.for('__cloudflare-context__');

  afterEach(() => {
    delete (globalThis as Record<symbol, unknown>)[CONTEXT];
    vi.unstubAllEnvs();
  });

  test('reads bindings and vars from the Worker request context', () => {
    const MAILER = mailerBinding();
    (globalThis as Record<symbol, unknown>)[CONTEXT] = {
      env: { MAILER, MAILER_PROJECT: 'umami-staging' },
      ctx: {},
    };

    const current = currentMailEnvironment();

    expect(current.bindings.MAILER).toBe(MAILER);
    expect(current.vars.MAILER_PROJECT).toBe('umami-staging');
  });

  test('falls back to process.env for vars outside the Worker', () => {
    vi.stubEnv('MAIL_FROM', 'umami@exemplo.com');
    vi.stubEnv('NODE_ENV', 'development');

    const current = currentMailEnvironment();

    expect(current.bindings).toEqual({});
    expect(current.vars.MAIL_FROM).toBe('umami@exemplo.com');
    expect(current.production).toBe(false);
  });
});

describe('pluggable providers', () => {
  function fakeFactory(allowedInProduction = true) {
    const send = vi.fn().mockResolvedValue({ ok: true });

    return {
      send,
      factory: {
        name: 'fake',
        allowedInProduction,
        create: (environment: MailEnvironment) =>
          environment.bindings.FAKE ? { name: 'fake', send } : null,
      },
    };
  }

  test('registers Mailer, Email Service and log, in this order of priority', () => {
    expect(mailProviders.map(({ name }) => name)).toEqual(['mailer', 'cloudflare', 'log']);
    expect(mailProviders.find(({ name }) => name === 'log')?.allowedInProduction).toBe(false);
  });

  test('uses a provider registered in a list without touching the port', async () => {
    const { send, factory } = fakeFactory();

    await expect(sendMail(message, env({ bindings: { FAKE: {} } }), [factory])).resolves.toEqual({
      ok: true,
    });
    expect(send).toHaveBeenCalledWith(message);
  });

  test('MAIL_PROVIDER picks a registered provider by name', () => {
    const { factory } = fakeFactory();

    expect(
      resolveMailProvider(env({ bindings: { FAKE: {} }, vars: { MAIL_PROVIDER: 'fake' } }), [
        factory,
      ])?.name,
    ).toBe('fake');
  });

  test('a factory that throws becomes send_failed, never an exception', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      name: 'broken',
      allowedInProduction: true,
      create: () => {
        throw new Error('bad config pessoa@exemplo.com');
      },
    };

    await expect(sendMail(message, env(), [broken])).resolves.toEqual({
      ok: false,
      code: 'send_failed',
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain(message.to);
  });

  test('skips a provider not allowed in production', () => {
    const { factory } = fakeFactory(false);
    const target = { bindings: { FAKE: {} } };

    expect(resolveMailProvider(env(target), [factory])).toBeNull();
    expect(resolveMailProvider(env({ ...target, production: false }), [factory])?.name).toBe(
      'fake',
    );
  });
});
