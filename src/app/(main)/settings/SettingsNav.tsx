import { useMessages, useNavigation } from '@/components/hooks';
import { BackNavItem } from '@/components/shell/BackNavItem';
import { NavItem, NavSection } from '@/components/shell/NavItem';
import { flattenNav, getActiveId, getSettingsNav } from '@/components/shell/nav';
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
  const groups = getSettingsNav({ t, renderUrl, teamId });
  const activeId = getActiveId(flattenNav(groups), pathname, 'contains');

  return (
    <div className={styles.groups}>
      <BackNavItem isCollapsed={isCollapsed} onClick={onItemClick} />
      {groups.map(group => (
        <NavSection key={group.id} label={group.label} isCollapsed={isCollapsed}>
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
      ))}
    </div>
  );
}
