export interface RootDestinationInput {
  /** Modo nuvem: o login não usa o token local. */
  cloudMode: boolean;
  hasToken: boolean;
  /** O último time aberto, guardado pelo app. */
  lastTeam: string | null | undefined;
}

/** Para onde a raiz manda: login, último time ou sites. */
export function getRootDestination({ cloudMode, hasToken, lastTeam }: RootDestinationInput) {
  // Without a token we already know the user is logged out; skip the /websites.
  if (!cloudMode && !hasToken) {
    return '/login';
  }

  return lastTeam ? `/teams/${lastTeam}/websites` : '/websites';
}
