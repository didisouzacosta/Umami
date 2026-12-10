import { describe, expect, test, vi } from 'vitest';
import type { MailEnvironment, MailMessage } from '../index';
import { cloudflareProvider } from './cloudflare';

const message: MailMessage = {
  to: 'pessoa@exemplo.com',
  subject: 'Seu código de acesso',
  text: 'Código: 123456',
  html: '<p>Código: <strong>123456</strong></p>',
  tag: 'login-code',
};

function emailBinding() {
  return { send: vi.fn().mockResolvedValue({ messageId: 'e1' }) };
}

function send(EMAIL: ReturnType<typeof emailBinding>, MAIL_FROM: string) {
  const environment: MailEnvironment = {
    bindings: { EMAIL },
    vars: { MAIL_FROM },
    production: true,
  };
  const provider = cloudflareProvider.create(environment);

  if (!provider) {
    throw new Error('cloudflare not configured');
  }

  return provider.send(message);
}

describe('cloudflare provider', () => {
  test('sends through the Email Service with the parsed sender', async () => {
    const EMAIL = emailBinding();

    await expect(send(EMAIL, 'Umami Analytics <umami@exemplo.com>')).resolves.toEqual({
      ok: true,
    });
    expect(EMAIL.send).toHaveBeenCalledWith({
      from: { email: 'umami@exemplo.com', name: 'Umami Analytics' },
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  });

  test('accepts a bare address as the sender', async () => {
    const EMAIL = emailBinding();

    await send(EMAIL, 'umami@exemplo.com');

    expect(EMAIL.send.mock.calls[0][0].from).toEqual({ email: 'umami@exemplo.com' });
  });
});
