import { consumeMagicLink } from '@/lib/magic-link';
import { openSession } from '@/lib/magic-link/session';
import { badRequest, unauthorized } from '@/lib/response';
import { getUser } from '@/queries/prisma';
import { magicLinkVerifySchema } from '../schema';

// Confirma o Magic Link (UMI-4.3): gasta o token e abre a sessão no formato do antigo login.
// Token inválido, expirado ou já usado recebem o mesmo 401.
export async function POST(request: Request) {
  const result = magicLinkVerifySchema.safeParse(await request.json().catch(() => undefined));

  if (!result.success) {
    return badRequest();
  }

  const consumed = await consumeMagicLink(result.data.token);
  const user = consumed ? await getUser(consumed.id, { includePassword: true }) : null;

  if (!user) {
    return unauthorized({ code: 'magic-link-invalid' });
  }

  return openSession(user);
}
