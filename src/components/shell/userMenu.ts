import { DOCS_URL, ROLES } from '@/lib/constants';

/** Um item do menu do usuário (L5.2). Idioma e Tema abrem submenu; o resto navega. */
export interface UserMenuItem {
  id: 'settings' | 'language' | 'theme' | 'admin' | 'docs' | 'support' | 'separator' | 'logout';
  /** Nome da chave em `labels` (`useMessages`). */
  label?: string;
  path?: string;
  target?: '_blank';
}

/**
 * O que o menu do usuário mostra para cada papel e modo, na ordem do quadro: Administrador só para
 * admin fora do Cloud; Documentação e Suporte só no Cloud; Sair depois da divisória, sem cor de perigo.
 * Os rótulos são nomes de chave de `labels`; `getUrl` põe o endereço do Cloud quando for o caso.
 */
export function getUserMenuItems({
  isAdmin,
  cloudMode,
  getUrl = url => url,
}: {
  isAdmin: boolean;
  cloudMode: boolean;
  getUrl?: (url: string) => string;
}): UserMenuItem[] {
  const items: (UserMenuItem | false)[] = [
    { id: 'settings', label: 'settings', path: getUrl('/settings') },
    { id: 'language', label: 'language' },
    { id: 'theme', label: 'theme' },
    !cloudMode && isAdmin && { id: 'admin', label: 'admin', path: '/admin' },
    cloudMode && { id: 'docs', label: 'documentation', path: DOCS_URL, target: '_blank' },
    cloudMode && { id: 'support', label: 'support', path: getUrl('/settings/support') },
    { id: 'separator' },
    { id: 'logout', label: 'logout', path: getUrl('/logout') },
  ];

  return items.filter(Boolean) as UserMenuItem[];
}

/** A função que aparece embaixo do nome no cartão (nome da chave em `labels`). */
export function getRoleLabel(role: string) {
  if (role === ROLES.admin) return 'admin';
  if (role === ROLES.viewOnly) return 'viewOnly';
  return 'user';
}

/** Submenu de tema: só Claro e Escuro, com ✓ no atual. */
export const THEME_OPTIONS = [
  { id: 'light', label: 'light' },
  { id: 'dark', label: 'dark' },
] as const;
