// Mailer compartilhado, por RPC (binding MAILER; só Workers da mesma conta). Projeto em MAILER_PROJECT.
import type { MailProvider, MailProviderFactory } from '../index';

interface MailerBinding {
  send(input: {
    project: string;
    to: string;
    subject: string;
    text: string;
    html?: string;
    tags: { name: string; value: string }[];
  }): Promise<{ ok: boolean }>;
}

const DEFAULT_MAILER_PROJECT = 'umami';

function isMailerBinding(value: unknown): value is MailerBinding {
  return typeof (value as { send?: unknown } | undefined)?.send === 'function';
}

export const mailerProvider: MailProviderFactory = {
  name: 'mailer',
  allowedInProduction: true,
  create({ bindings, vars }): MailProvider | null {
    const binding = bindings.MAILER;

    if (!isMailerBinding(binding)) {
      return null;
    }

    const project = vars.MAILER_PROJECT?.trim() || DEFAULT_MAILER_PROJECT;

    return {
      name: 'mailer',
      async send(message) {
        const result = await binding.send({
          project,
          to: message.to,
          subject: message.subject,
          text: message.text,
          ...(message.html ? { html: message.html } : {}),
          tags: [{ name: 'type', value: message.tag }],
        });

        return result?.ok ? { ok: true } : { ok: false, code: 'refused' };
      },
    };
  },
};
