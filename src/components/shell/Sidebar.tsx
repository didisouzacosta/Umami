import { Button, Icon } from '@umami/react-zen';
import { AdminNav } from '@/app/(main)/admin/AdminNav';
import { SettingsNav } from '@/app/(main)/settings/SettingsNav';
import { WebsiteNav } from '@/app/(main)/websites/[websiteId]/WebsiteNav';
import { OverlayScrollArea } from '@/components/common/OverlayScrollArea';
import scrollStyles from '@/components/common/OverlayScrollArea.module.css';
import { useGlobalState, useMessages, useNavigation } from '@/components/hooks';
import { PanelLeft, X } from '@/components/icons';
import { UserButton } from '@/components/input/UserButton';
import { Logo } from '@/components/svg';
import { StackedContext } from './Crumbs';
import { MainNav } from './MainNav';
import { getNavContext } from './nav';
import styles from './Sidebar.module.css';

/**
 * Sidebar fixa da L5.2: marca e botão de recolher, a navegação do contexto (principal, site,
 * configurações ou admin) e o usuário embaixo. Recolhida tem 64 px e não é lembrada.
 * Na gaveta (`variant="drawer"`), o botão fecha, o time e a entidade vêm no topo e escolher um
 * item fecha a gaveta.
 */
export function Sidebar({ variant, onClose }: { variant?: 'drawer'; onClose?: () => void }) {
  const { t, labels } = useMessages();
  const { pathname, websiteId } = useNavigation();
  const [collapsedState, setIsCollapsed] = useGlobalState('sidenav-collapsed', false);
  const isDrawer = variant === 'drawer';
  const isCollapsed = !isDrawer && !!collapsedState;
  const context = getNavContext({ pathname, websiteId });
  const navProps = { isCollapsed, onItemClick: onClose };

  return (
    <aside className={styles.sidebar} data-collapsed={isCollapsed || undefined}>
      <div className={styles.top}>
        <span className={styles.brand}>
          <Icon size="lg">
            <Logo />
          </Icon>
          {!isCollapsed && 'umami'}
        </span>
        {isDrawer ? (
          <Button variant="quiet" size="icon-sm" aria-label={t(labels.close)} onPress={onClose}>
            <Icon size="sm">
              <X />
            </Icon>
          </Button>
        ) : (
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
        )}
      </div>
      {isDrawer && <StackedContext />}
      <div className={styles.nav}>
        <OverlayScrollArea
          showScrollIndicators
          className={isCollapsed ? scrollStyles.collapsed : undefined}
        >
          <nav>
            {context === 'website' && websiteId ? (
              <WebsiteNav websiteId={websiteId} {...navProps} />
            ) : context === 'settings' ? (
              <SettingsNav {...navProps} />
            ) : context === 'admin' ? (
              <AdminNav {...navProps} />
            ) : (
              <MainNav {...navProps} />
            )}
          </nav>
        </OverlayScrollArea>
      </div>
      <div className={styles.footer}>
        <UserButton showText={!isCollapsed} onClose={onClose} />
      </div>
    </aside>
  );
}
