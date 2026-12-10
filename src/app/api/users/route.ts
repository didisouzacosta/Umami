import { z } from 'zod';
import { ROLES } from '@/lib/constants';
import { uuid } from '@/lib/crypto';
import { randomPasswordHash } from '@/lib/password';
import { parseRequest } from '@/lib/request';
import { badRequest, json, unauthorized } from '@/lib/response';
import { userEmailParam, userRoleParam } from '@/lib/schema';
import { canCreateUser } from '@/permissions';
import { createUser, getUserByEmail, getUserByUsername } from '@/queries/prisma';
import { userConflictResponse } from './conflict';

// UMI-4.6: criar usuário pede nome e e-mail. Ninguém entra por senha: a coluna `password`
// recebe um valor aleatório que ninguém conhece.
export async function POST(request: Request) {
  const schema = z.object({
    id: z.uuid().optional(),
    username: z.string().max(255),
    email: userEmailParam,
    role: userRoleParam,
  });

  const { auth, body, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  if (!(await canCreateUser(auth))) {
    return unauthorized();
  }

  const { id, username, email, role } = body;

  const existingUser = await getUserByUsername(username, { showDeleted: true });

  if (existingUser) {
    return badRequest({ message: 'User already exists' });
  }

  if (await getUserByEmail(email, { showDeleted: true })) {
    return badRequest({ message: 'Email already in use' });
  }

  try {
    const user = await createUser({
      id: id || uuid(),
      username: username.toLowerCase(),
      email,
      password: randomPasswordHash(),
      role: role ?? ROLES.user,
    });

    return json(user);
  } catch (e) {
    const conflict = userConflictResponse(e);

    if (conflict) {
      return conflict;
    }

    throw e;
  }
}
