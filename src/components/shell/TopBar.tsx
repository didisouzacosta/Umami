'use client';
import { Fragment, type MouseEvent, type ReactNode } from 'react';
import { useMessages, useNavigation, useWebsiteNavItems } from '@/components/hooks';
import { BoardSelect } from '@/components/input/BoardSelect';
import { LinkSelect } from '@/components/input/LinkSelect';
import { PixelSelect } from '@/components/input/PixelSelect';
import { TeamsButton } from '@/components/input/TeamsButton';
import { WebsiteSelect } from '@/components/input/WebsiteSelect';
import { type EntityKind, getEntityHref, getEntityKind, getPageCrumb } from './breadcrumb';
import {
  getActiveId,
  getAdminNav,
  getMainNav,
  getNavContext,
  getSettingsNav,
  type NavItem,
} from './nav';
import styles from './TopBar.module.css';

/** Barra superior de 56 px com o breadcrumb Time ▾ / Entidade ▾ / Página. */
export function TopBar() {
  const { t } = useMessages();
  const { pathname, websiteId, linkId, pixelId, boardId, teamId, router, renderUrl } =
    useNavigation();
  const { items: websiteGroups, selectedKey: websiteKey } = useWebsiteNavItems(websiteId ?? '');
  const context = getNavContext({ pathname, websiteId });
  const entity = getEntityKind({ websiteId, linkId, pixelId, boardId });
  const options = { t, renderUrl, teamId };

  const activeLabel = (() => {
    const find = (items: NavItem[], id?: string) => items.find(item => item.id === id)?.label;

    switch (context) {
      case 'website':
        return websiteGroups.flatMap(group => group.items).find(({ id }) => id === websiteKey)
          ?.label;
      case 'settings': {
        const { items } = getSettingsNav(options);
        return find(items, getActiveId(items, pathname, 'contains'));
      }
      case 'admin': {
        const { items } = getAdminNav(options);
        return find(items, getActiveId(items, pathname, 'prefix'));
      }
      default: {
        const items = getMainNav(options);
        return find(items, getActiveId(items, pathname, 'prefix'));
      }
    }
  })();

  const page = getPageCrumb({ context, entity, activeLabel });

  const handleChange = (kind: EntityKind) => (value: string | number | null) => {
    const href = getEntityHref(renderUrl, kind, value);

    if (href) {
      router.push(href);
    }
  };

  // Os seletores forçam o próprio vão em linha; o segmento usa 8 entre o nome e o chevron.
  const buttonProps = { className: styles.segment, style: { gap: 'calc(var(--spacing) * 2)' } };
  const crumbs: ReactNode[] = [<TeamsButton key="team" />];

  if (entity === 'website') {
    crumbs.push(
      <WebsiteSelect
        key="entity"
        websiteId={websiteId}
        teamId={teamId}
        includeTeams={!teamId}
        onChange={handleChange('website')}
        buttonProps={buttonProps}
      />,
    );
  } else if (entity === 'link') {
    crumbs.push(
      <LinkSelect
        key="entity"
        linkId={linkId}
        teamId={teamId}
        onChange={handleChange('link')}
        buttonProps={buttonProps}
      />,
    );
  } else if (entity === 'pixel') {
    crumbs.push(
      <PixelSelect
        key="entity"
        pixelId={pixelId}
        teamId={teamId}
        onChange={handleChange('pixel')}
        buttonProps={buttonProps}
      />,
    );
  } else if (entity === 'board') {
    crumbs.push(
      <BoardSelect
        key="entity"
        boardId={boardId}
        teamId={teamId}
        onChange={handleChange('board')}
        buttonProps={buttonProps}
      />,
    );
  }

  if (page) {
    crumbs.push(
      <span key="page" className={styles.current} aria-current="page" title={page}>
        {page}
      </span>,
    );
  }

  return (
    <header className={styles.bar}>
      {crumbs.map((crumb, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <span className={styles.separator} aria-hidden="true">
              /
            </span>
          )}
          {crumb}
        </Fragment>
      ))}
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
