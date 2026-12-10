import { randomPasswordHash } from '@/lib/password';
import redis from '@/lib/redis';
import { parseRequest } from '@/lib/request';
import { json, unauthorized } from '@/lib/response';
import { updateUser } from '@/queries/prisma/user';

// UMI-4.6: "Sair de todos os aparelhos". Toda sessão carrega a impressão do `password`
// do usuário (`pwd`, em src/lib/auth.ts); gravar um valor aleatório novo derruba todas,
// inclusive a atual. API keys não dependem do `password` e continuam valendo.
export async function POST(request: Request) {
  const { auth, error } = await parseRequest(request);

  if (error) {
    return error();
  }

  if (!auth.user?.id) {
    return unauthorized();
  }

  await updateUser(auth.user.id, { password: randomPasswordHash() });

  if (redis.enabled && auth.authKey) {
    await redis.client.del(auth.authKey);
  }

  return json({ ok: true });
}
