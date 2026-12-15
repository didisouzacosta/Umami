import { Button, Icon } from '@umami/react-zen';
import { AdminNav } from '@/app/(main)/admin/AdminNav';
import { SettingsNav } from '@/app/(main)/settings/SettingsNav';
import { WebsiteNav } from '@/app/(main)/websites/[websiteId]/WebsiteNav';
import { OverlayScrollArea } from '@/components/common/OverlayScrollArea';
import scrollStyles from '@/components/common/OverlayScrollArea.module.css';
import { useGlobalState, useMessages, useNavigation } from '@/components/hooks';
import { PanelLeft } from '@/components/icons';
import { UserButton } from '@/components/input/UserButton';
import { Logo } from '@/components/svg';
import { MainNav } from './MainNav';
import { getNavContext } from './nav';
import styles from './Sidebar.module.css';

/**
 * Sidebar fixa da L5.2: marca e botão de recolher, a navegação do contexto (principal, site,
 * configurações ou admin) e o usuário embaixo. Recolhida tem 64 px e não é lembrada.
 */
export function Sidebar() {
  const { t, labels } = useMessages();
  const { pathname, websiteId } = useNavigation();
  const [isCollapsed, setIsCollapsed] = useGlobalState('sidenav-collapsed', false);
  const context = getNavContext({ pathname, websiteId });

  return (
    <aside className={styles.sidebar} data-collapsed={isCollapsed || undefined}>
      <div className={styles.top}>
        <span className={styles.brand}>
          <Icon size="lg">
            <Logo />
          </Icon>
          {!isCollapsed && 'umami'}
        </span>
        <Button
          variant="quiet"
          size="icon-sm"
          aria-label={t(labels.menu)}
          aria-expanded={!isCollapsed}
          onPress={() => setIsCollapsed(!isCollapsed)}
        >
          <Icon size="sm">
            <PanelLeft />
          </Icon>
        </Button>
      </div>
      <div className={styles.nav}>
        <OverlayScrollArea
          showScrollIndicators
          className={isCollapsed ? scrollStyles.collapsed : undefined}
        >
          <nav>
            {context === 'website' && websiteId ? (
              <WebsiteNav websiteId={websiteId} isCollapsed={isCollapsed} />
            ) : context === 'settings' ? (
              <SettingsNav isCollapsed={isCollapsed} />
            ) : context === 'admin' ? (
              <AdminNav isCollapsed={isCollapsed} />
            ) : (
              <MainNav isCollapsed={isCollapsed} />
            )}
          </nav>
        </OverlayScrollArea>
      </div>
      <div className={styles.footer}>
        <UserButton showText={!isCollapsed} />
      </div>
    </aside>
  );
}
