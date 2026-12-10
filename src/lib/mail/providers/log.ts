// Log no console, só fora de produção (a porta garante): o dev precisa ler o código no terminal.
// O destinatário sai mascarado.
import { maskEmail } from '../address';
import type { MailProvider, MailProviderFactory } from '../index';

const provider: MailProvider = {
  name: 'log',
  async send(message) {
    console.info('[mail:log]', {
      to: maskEmail(message.to),
      subject: message.subject,
      tag: message.tag,
      text: message.text,
    });

    return { ok: true };
  },
};

export const logProvider: MailProviderFactory = {
  name: 'log',
  allowedInProduction: false,
  create: () => provider,
};
