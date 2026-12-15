import { useEffect, useState } from 'react';
import { useMessages, useWebsiteNavItems } from '@/components/hooks';
import { BackNavItem } from '@/components/shell/BackNavItem';
import { NavItem, NavSection } from '@/components/shell/NavItem';
import styles from '@/components/shell/Sidebar.module.css';
import {
  parseClosedGroups,
  toggleClosedGroup,
  WEBSITE_NAV_GROUPS_STORAGE,
} from '@/components/shell/websiteNavGroups';
import { getItem, setItem } from '@/lib/storage';

export function WebsiteNav({
  websiteId,
  isCollapsed,
  onItemClick,
}: {
  websiteId: string;
  isCollapsed?: boolean;
  onItemClick?: () => void;
}) {
  const { t, labels } = useMessages();
  const { items, selectedKey } = useWebsiteNavItems(websiteId);
  // Abertos no primeiro render (igual ao servidor); o que o navegador guardou entra depois.
  const [closed, setClosed] = useState<string[]>([]);

  useEffect(() => {
    setClosed(parseClosedGroups(getItem(WEBSITE_NAV_GROUPS_STORAGE)));
  }, []);

  const toggle = (id: string) => {
    const next = toggleClosedGroup(closed, id);
    setClosed(next);
    setItem(WEBSITE_NAV_GROUPS_STORAGE, next);
  };

  return (
    <div className={styles.groups}>
      <BackNavItem isCollapsed={isCollapsed} onClick={onItemClick} />
      {items.map(({ id: groupId, label: groupLabel, items: groupItems }) => (
        <NavSection
          key={groupId}
          label={groupLabel}
          isCollapsed={isCollapsed}
          isOpen={!closed.includes(groupId)}
          onToggle={() => toggle(groupId)}
        >
          {groupItems.map(({ id, path, label, icon, cloud }) => (
            <NavItem
              key={id}
              href={path}
              label={label}
              icon={icon}
              badge={cloud ? t(labels.cloud) : undefined}
              isActive={id === selectedKey}
              isCollapsed={isCollapsed}
              onClick={onItemClick}
            />
          ))}
        </NavSection>
      ))}
    </div>
  );
}
