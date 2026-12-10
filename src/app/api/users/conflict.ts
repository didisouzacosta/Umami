import { badRequest } from '@/lib/response';

// O nome e o e-mail têm índice único. A rota confere antes de gravar, mas dois pedidos ao
// mesmo tempo passam pela conferência; quem perde recebe o P2002 do Prisma, que vira o
// mesmo 400 da conferência em vez de um 500.
export function userConflictResponse(error: unknown): Response | null {
  const { code, meta } = (error ?? {}) as { code?: string; meta?: unknown };

  if (code !== 'P2002') {
    return null;
  }

  return JSON.stringify(meta ?? '').includes('email')
    ? badRequest({ message: 'Email already in use' })
    : badRequest({ message: 'User already exists' });
}
