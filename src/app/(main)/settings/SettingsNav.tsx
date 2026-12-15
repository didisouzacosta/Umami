import { useMessages, useNavigation } from '@/components/hooks';
import { BackNavItem } from '@/components/shell/BackNavItem';
import { NavItem, NavSection } from '@/components/shell/NavItem';
import { getActiveId, getSettingsNav } from '@/components/shell/nav';
import styles from '@/components/shell/Sidebar.module.css';

export function SettingsNav({
  isCollapsed,
  onItemClick,
}: {
  isCollapsed?: boolean;
  onItemClick?: () => void;
}) {
  const { t } = useMessages();
  const { renderUrl, pathname, teamId } = useNavigation();
  const group = getSettingsNav({ t, renderUrl, teamId });
  const activeId = getActiveId(group.items, pathname, 'contains');

  return (
    <div className={styles.groups}>
      <BackNavItem isCollapsed={isCollapsed} onClick={onItemClick} />
      <NavSection label={group.label} isCollapsed={isCollapsed}>
        {group.items.map(({ id, label, path, icon }) => (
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
      </NavSection>
    </div>
  );
}
