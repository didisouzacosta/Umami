import { badRequest } from '@/lib/response';

// O nome e o e-mail têm índice único. A rota confere antes de gravar, mas dois pedidos ao
// mesmo tempo passam pela conferência; quem perde recebe o P2002 do Prisma, que vira o
// mesmo 400 da conferência em vez de um 500.
// O código vira texto traduzido na tela (message.email-already-in-use, via getErrorMessage).
export function emailInUseResponse(): Response {
  return badRequest({ code: 'email-already-in-use', message: 'Email already in use' });
}

export function userConflictResponse(error: unknown): Response | null {
  const { code, meta } = (error ?? {}) as { code?: string; meta?: unknown };

  if (code !== 'P2002') {
    return null;
  }

  return JSON.stringify(meta ?? '').includes('email')
    ? emailInUseResponse()
    : badRequest({ message: 'User already exists' });
}
