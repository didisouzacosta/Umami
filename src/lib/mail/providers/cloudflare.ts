// Cloudflare Email Service (binding send_email EMAIL), com o remetente em MAIL_FROM.
import { type Address, parseAddress } from '../address';
import type { MailProvider, MailProviderFactory } from '../index';

interface SendEmailBinding {
  send(message: {
    from: Address;
    to: string[];
    subject: string;
    text: string;
    html?: string;
  }): Promise<unknown>;
}

function isSendEmailBinding(value: unknown): value is SendEmailBinding {
  return typeof (value as { send?: unknown } | undefined)?.send === 'function';
}

export const cloudflareProvider: MailProviderFactory = {
  name: 'cloudflare',
  allowedInProduction: true,
  create({ bindings, vars }): MailProvider | null {
    const binding = bindings.EMAIL;
    const from = parseAddress(vars.MAIL_FROM);

    if (!isSendEmailBinding(binding) || !from) {
      return null;
    }

    return {
      name: 'cloudflare',
      async send(message) {
        await binding.send({
          from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
          ...(message.html ? { html: message.html } : {}),
        });

        return { ok: true };
      },
    };
  },
};
