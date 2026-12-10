import { z } from 'zod';
import { normalizeEmail } from '@/lib/mail/address';
import { parseRequest } from '@/lib/request';
import { badRequest, json, notFound, ok, unauthorized } from '@/lib/response';
import { userEmailParam, userRoleParam } from '@/lib/schema';
import { canDeleteUser, canUpdateUser, canViewUser } from '@/permissions';
import {
  deleteMagicLinkTokens,
  deleteUser,
  getUser,
  getUserByEmail,
  getUserByUsername,
  updateUser,
} from '@/queries/prisma';
import { userConflictResponse } from '../conflict';

export async function GET(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const { auth, error } = await parseRequest(request);

  if (error) {
    return error();
  }

  const { userId } = await params;

  if (!(await canViewUser(auth, userId))) {
    return unauthorized();
  }

  const user = await getUser(userId);

  return json(user);
}

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const schema = z.object({
    username: z.string().max(255).optional(),
    email: userEmailParam.optional(),
    role: userRoleParam.optional(),
  });

  const { auth, body, error } = await parseRequest(request, schema);

  if (error) {
    return error();
  }

  const { userId } = await params;

  if (!(await canUpdateUser(auth, userId))) {
    return unauthorized();
  }

  const { username, email, role } = body;

  const user = await getUser(userId);

  if (!user) {
    return notFound();
  }

  const data: any = {};

  // Only admin can change these fields. There is no password to change (UMI-4.6), and only
  // an admin changes someone's email (decisão 15), since the email is how they sign in.
  if (role && auth.user.isAdmin) {
    data.role = role;
  }

  if (username && auth.user.isAdmin) {
    data.username = username.toLowerCase();
  }

  if (email && auth.user.isAdmin) {
    const owner = await getUserByEmail(email, { showDeleted: true });

    if (owner && owner.id !== userId) {
      return badRequest({ message: 'Email already in use' });
    }

    data.email = email;
  }

  // Check when username changes
  if (data.username && user.username !== data.username) {
    const existingUser = await getUserByUsername(data.username);

    if (existingUser && existingUser.id !== userId) {
      return badRequest({ message: 'User already exists' });
    }
  }

  // Links já enviados ao e-mail antigo deixam de valer quando o e-mail muda.
  const emailChanged = !!data.email && normalizeEmail(data.email) !== user.email;

  try {
    const updated = await updateUser(userId, data);

    if (emailChanged) {
      await deleteMagicLinkTokens(userId);
    }

    return json(updated);
  } catch (e) {
    const conflict = userConflictResponse(e);

    if (conflict) {
      return conflict;
    }

    throw e;
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { auth, error } = await parseRequest(request);

  if (error) {
    return error();
  }

  const { userId } = await params;

  if (!(await canDeleteUser(auth))) {
    return unauthorized();
  }

  if (userId === auth.user.id) {
    return badRequest({ message: 'You cannot delete yourself.' });
  }

  await deleteUser(userId);

  return ok();
}
