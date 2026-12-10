import { after } from 'next/server';
import { requestMagicLink } from '@/lib/magic-link';
import { currentMailEnvironment } from '@/lib/mail';
import { badRequest, ok } from '@/lib/response';
import { magicLinkRequestSchema } from './schema';

// Pede um Magic Link (UMI-4.3). A resposta é sempre a mesma e sai antes de qualquer consulta: o
// pedido roda depois dela (`after()`, que no Worker vira `ctx.waitUntil`), senão a latência
// revelaria se a conta existe. O Worker limita esta rota por IP (cloudflare/rate-limit.ts).
export async function POST(request: Request) {
  const result = magicLinkRequestSchema.safeParse(await request.json().catch(() => undefined));

  // 400 genérico: nem o motivo nem o valor recebido voltam na resposta.
  if (!result.success) {
    return badRequest();
  }

  const { email, locale } = result.data;
  // Lido ainda dentro do pedido, enquanto o contexto do Worker está à mão.
  const environment = currentMailEnvironment();

  after(() => requestMagicLink(email, locale, environment));

  return ok();
}
