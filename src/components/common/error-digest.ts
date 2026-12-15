// Um código curto, sem espaço: o `digest` que o Next põe no erro do servidor. Nada que pareça mensagem.
const DIGEST = /^[\w-]{1,64}$/;

/** O código do erro que a tela pode mostrar. Nunca a mensagem nem a pilha. */
export function getErrorDigest(error: unknown): string | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }

  const { digest } = error as Error & { digest?: unknown };

  return typeof digest === 'string' && DIGEST.test(digest) ? digest : undefined;
}
