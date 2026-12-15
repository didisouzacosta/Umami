// Itens da sidebar por contexto. Funções puras: quem chama passa o `t` e o `renderUrl` do app.
import type { ReactNode } from 'react';
import {
  Globe,
  Grid2x2,
  KeyRound,
  LayoutDashboard,
  LinkIcon,
  PanelsLeftBottom,
  Settings2,
  ShieldCheck,
  User,
  UserCircle,
  Users,
} from '@/components/icons';
import { labels } from '@/components/messages';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: ReactNode;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export interface NavOptions {
  t: (key: string) => string;
  renderUrl: (path: string, params?: Record<string, string | number> | false) => string;
  teamId?: string;
}

export type NavContext = 'website' | 'settings' | 'admin' | 'main';

/** O conteúdo da sidebar muda com a rota: site, configurações, admin ou principal, nessa ordem. */
export function getNavContext({
  pathname,
  websiteId,
}: {
  pathname: string;
  websiteId?: string;
}): NavContext {
  if (websiteId) return 'website';
  if (pathname.includes('/settings')) return 'settings';
  if (pathname.includes('/admin')) return 'admin';
  return 'main';
}

/** Principal: Dashboard só fora de time; os links não carregam a query. */
export function getMainNav({ t, renderUrl, teamId }: NavOptions): NavItem[] {
  const item = (id: string, label: string, path: string, icon: ReactNode) => ({
    id,
    label: t(label),
    path: renderUrl(path, false),
    icon,
  });

  return [
    ...(teamId ? [] : [item('dashboard', labels.dashboard, '/dashboard', <PanelsLeftBottom />)]),
    item('boards', labels.boards, '/boards', <LayoutDashboard />),
    item('websites', labels.websites, '/websites', <Globe />),
    item('links', labels.links, '/links', <LinkIcon />),
    item('pixels', labels.pixels, '/pixels', <Grid2x2 />),
  ];
}

/** Configurações: os links mantêm o time e a query atual, como antes. */
export function getSettingsNav({ t, renderUrl }: NavOptions): NavGroup {
  const item = (id: string, label: string, icon: ReactNode) => ({
    id,
    label: t(label),
    path: renderUrl(`/settings/${id}`),
    icon,
  });

  return {
    id: 'settings',
    label: t(labels.settings),
    items: [
      item('preferences', labels.preferences, <Settings2 />),
      item('profile', labels.profile, <UserCircle />),
      item('teams', labels.teams, <Users />),
      item('security', labels.security, <ShieldCheck />),
      item('api-keys', labels.apiKeys, <KeyRound />),
    ],
  };
}

/** Admin: caminhos sem o prefixo do time, como antes. */
export function getAdminNav({ t }: NavOptions): NavGroup {
  const item = (id: string, label: string, icon: ReactNode) => ({
    id,
    label: t(label),
    path: `/admin/${id}`,
    icon,
  });

  return {
    id: 'admin',
    label: t(labels.admin),
    items: [
      item('users', labels.users, <User />),
      item('websites', labels.websites, <Globe />),
      item('teams', labels.teams, <Users />),
      item('security', labels.security, <ShieldCheck />),
    ],
  };
}

/** Item ativo: pelo começo do caminho (`prefix`) ou quando o caminho contém o do item (`contains`). */
export function getActiveId(
  items: NavItem[],
  pathname: string,
  match: 'prefix' | 'contains',
): string | undefined {
  return items.find(({ path }) => {
    const base = path.split('?')[0];
    return match === 'prefix' ? pathname.startsWith(base) : pathname.includes(base);
  })?.id;
}
