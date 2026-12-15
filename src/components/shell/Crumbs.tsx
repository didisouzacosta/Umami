import { useNavigation } from '@/components/hooks';
import { BoardSelect } from '@/components/input/BoardSelect';
import { LinkSelect } from '@/components/input/LinkSelect';
import { PixelSelect } from '@/components/input/PixelSelect';
import { TeamsButton } from '@/components/input/TeamsButton';
import { WebsiteSelect } from '@/components/input/WebsiteSelect';
import { type EntityKind, getEntityHref, getEntityKind } from './breadcrumb';
import styles from './TopBar.module.css';

/** Seletor da entidade da rota (site, link, pixel ou board), que navega ao escolher outra. */
export function EntitySelect() {
  const { websiteId, linkId, pixelId, boardId, teamId, router, renderUrl } = useNavigation();
  const entity = getEntityKind({ websiteId, linkId, pixelId, boardId });

  const handleChange = (kind: EntityKind) => (value: string | number | null) => {
    const href = getEntityHref(renderUrl, kind, value);

    if (href) {
      router.push(href);
    }
  };

  // Os seletores forçam o próprio vão em linha; o segmento usa 8 entre o nome e o chevron.
  const buttonProps = { className: styles.segment, style: { gap: 'calc(var(--spacing) * 2)' } };

  switch (entity) {
    case 'website':
      return (
        <WebsiteSelect
          websiteId={websiteId}
          teamId={teamId}
          includeTeams={!teamId}
          onChange={handleChange('website')}
          buttonProps={buttonProps}
        />
      );
    case 'link':
      return (
        <LinkSelect
          linkId={linkId}
          teamId={teamId}
          onChange={handleChange('link')}
          buttonProps={buttonProps}
        />
      );
    case 'pixel':
      return (
        <PixelSelect
          pixelId={pixelId}
          teamId={teamId}
          onChange={handleChange('pixel')}
          buttonProps={buttonProps}
        />
      );
    case 'board':
      return (
        <BoardSelect
          boardId={boardId}
          teamId={teamId}
          onChange={handleChange('board')}
          buttonProps={buttonProps}
        />
      );
    default:
      return null;
  }
}

/** O time e a entidade empilhados, para o topo da gaveta. */
export function StackedContext() {
  return (
    <div className={`${styles.crumbs} ${styles.stacked}`}>
      <TeamsButton />
      <EntitySelect />
      <div className={styles.stackedDivider} />
    </div>
  );
}
