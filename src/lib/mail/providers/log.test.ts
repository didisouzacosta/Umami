import { afterEach, describe, expect, test, vi } from 'vitest';
import type { MailEnvironment, MailMessage } from '../index';
import { logProvider } from './log';

const message: MailMessage = {
  to: 'pessoa@exemplo.com',
  subject: 'Seu código de acesso',
  text: 'Código: 123456',
  tag: 'login-code',
};

const development: MailEnvironment = { bindings: {}, vars: {}, production: false };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('log provider', () => {
  test('masks the recipient but keeps the body for the developer', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await logProvider.create(development)?.send(message);

    expect(JSON.stringify(info.mock.calls)).not.toContain(message.to);
    expect(JSON.stringify(info.mock.calls)).toContain('pe***@exemplo.com');
  });

  test('prints the whole message (development only)', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await expect(logProvider.create(development)?.send(message)).resolves.toEqual({ ok: true });
    expect(JSON.stringify(info.mock.calls)).toContain('123456');
    expect(logProvider.allowedInProduction).toBe(false);
  });
});
