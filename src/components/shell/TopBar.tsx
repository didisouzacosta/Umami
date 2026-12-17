'use client';
import type { MouseEvent, ReactNode } from 'react';
import { useMessages, useNavigation, useWebsiteNavItems } from '@/components/hooks';
import { TeamsButton } from '@/components/input/TeamsButton';
import { getEntityKind, getPageCrumb } from './breadcrumb';
import { EntitySelect } from './Crumbs';
import { MobileDrawer } from './MobileDrawer';
import {
  flattenNav,
  getActiveId,
  getAdminNav,
  getMainNav,
  getNavContext,
  getSettingsNav,
  type NavItem,
} from './nav';
import styles from './TopBar.module.css';

/** O rótulo do item ativo da sidebar no contexto da rota. */
function useActiveLabel() {
  const { t } = useMessages();
  const { pathname, websiteId, teamId, renderUrl } = useNavigation();
  const { items: websiteGroups, selectedKey: websiteKey } = useWebsiteNavItems(websiteId ?? '');
  const context = getNavContext({ pathname, websiteId });
  const options = { t, renderUrl, teamId };
  const find = (items: NavItem[], id?: string) => items.find(item => item.id === id)?.label;

  switch (context) {
    case 'website':
      return {
        context,
        label: websiteGroups.flatMap(group => group.items).find(({ id }) => id === websiteKey)
          ?.label,
      };
    case 'settings': {
      const items = flattenNav(getSettingsNav(options));
      return { context, label: find(items, getActiveId(items, pathname, 'contains')) };
    }
    case 'admin': {
      const { items } = getAdminNav(options);
      return { context, label: find(items, getActiveId(items, pathname, 'prefix')) };
    }
    default: {
      const items = getMainNav(options);
      return { context, label: find(items, getActiveId(items, pathname, 'prefix')) };
    }
  }
}

/**
 * Barra superior de 56 px com o breadcrumb Time ▾ / Entidade ▾ / Página. Abaixo de 1024, o ☰ abre
 * a gaveta; abaixo de 768, o breadcrumb mostra só o último nível.
 */
export function TopBar() {
  const { t, labels } = useMessages();
  const { pathname, websiteId, linkId, pixelId, boardId } = useNavigation();
  const entity = getEntityKind({ websiteId, linkId, pixelId, boardId });
  const { context, label } = useActiveLabel();
  const page = getPageCrumb({
    context,
    entity,
    activeLabel: label,
    pathname,
    settingsLabel: t(labels.settings),
  });

  const crumbs: { key: string; node: ReactNode }[] = [{ key: 'team', node: <TeamsButton /> }];

  if (entity) {
    crumbs.push({ key: 'entity', node: <EntitySelect /> });
  }

  if (page) {
    crumbs.push({
      key: 'page',
      node: (
        <span className={styles.current} aria-current="page" title={page}>
          {page}
        </span>
      ),
    });
  }

  return (
    <header className={styles.bar}>
      <MobileDrawer />
      <div className={styles.crumbs}>
        {crumbs.map(({ key, node }, index) => (
          <span key={key} className={styles.crumb}>
            {index > 0 && (
              <span className={styles.separator} aria-hidden="true">
                /
              </span>
            )}
            {node}
          </span>
        ))}
      </div>
    </header>
  );
}

/** "Pular para o conteúdo": o primeiro foco da página, leva direto ao conteúdo. */
export function SkipLink() {
  const { t, labels } = useMessages();

  // Move o foco sem trocar a URL: o estado da tela fica todo nela, sem âncora a mais.
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  };

  return (
    <a href="#main-content" className={styles.skip} onClick={handleClick}>
      {t(labels.skipToContent)}
    </a>
  );
}
