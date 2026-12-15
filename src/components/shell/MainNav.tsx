import { useMessages, useNavigation } from '@/components/hooks';
import { NavItem } from './NavItem';
import { getActiveId, getMainNav } from './nav';
import styles from './Sidebar.module.css';

/** Contexto principal: Dashboard (só fora de time), Boards, Websites, Links e Pixels. */
export function MainNav({
  isCollapsed,
  onItemClick,
}: {
  isCollapsed?: boolean;
  onItemClick?: () => void;
}) {
  const { t } = useMessages();
  const { renderUrl, pathname, teamId } = useNavigation();
  const items = getMainNav({ t, renderUrl, teamId });
  const activeId = getActiveId(items, pathname, 'prefix');

  return (
    <div className={styles.group}>
      {items.map(({ id, label, path, icon }) => (
        <NavItem
          key={id}
          href={path}
          label={label}
          icon={icon}
          isActive={id === activeId}
          isCollapsed={isCollapsed}
          onClick={onItemClick}
        />
      ))}
    </div>
  );
}
