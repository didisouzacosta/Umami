// Provedores de e-mail registrados, na ordem de prioridade: sem MAIL_PROVIDER, a porta usa o
// primeiro que estiver configurado. Provedor novo = um arquivo nesta pasta e uma linha aqui.
import type { MailProviderFactory } from '../index';
import { cloudflareProvider } from './cloudflare';
import { logProvider } from './log';
import { mailerProvider } from './mailer';

export const mailProviders: readonly MailProviderFactory[] = [
  mailerProvider,
  cloudflareProvider,
  logProvider,
];
