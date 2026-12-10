import { describe, expect, test, vi } from 'vitest';
import type { MailEnvironment, MailMessage } from '../index';
import { mailerProvider } from './mailer';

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

function env(partial: Partial<MailEnvironment> = {}): MailEnvironment {
  return { bindings: {}, vars: {}, production: true, ...partial };
}

function send(environment: MailEnvironment) {
  const provider = mailerProvider.create(environment);

  if (!provider) {
    throw new Error('mailer not configured');
  }

  return provider.send(message);
}

describe('mailer provider', () => {
  test('sends through the Mailer with the default project and the tag', async () => {
    const MAILER = mailerBinding();

    await expect(send(env({ bindings: { MAILER } }))).resolves.toEqual({ ok: true });
    expect(MAILER.send).toHaveBeenCalledWith({
      project: 'umami',
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      tags: [{ name: 'type', value: 'login-code' }],
    });
  });

  test('uses MAILER_PROJECT when set', async () => {
    const MAILER = mailerBinding();

    await send(env({ bindings: { MAILER }, vars: { MAILER_PROJECT: 'outro' } }));

    expect(MAILER.send.mock.calls[0][0].project).toBe('outro');
  });

  test('reports a refusal from the Mailer', async () => {
    const MAILER = mailerBinding({
      ok: false,
      error: { code: 'sender_not_allowed', message: 'x' },
    });

    await expect(send(env({ bindings: { MAILER } }))).resolves.toEqual({
      ok: false,
      code: 'refused',
    });
  });
});
