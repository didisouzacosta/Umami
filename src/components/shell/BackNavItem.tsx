import { useMessages, useNavigation } from '@/components/hooks';
import { ArrowLeft } from '@/components/icons';
import { NavItem } from './NavItem';
import styles from './Sidebar.module.css';

/** "Voltar" dos contextos internos (site, configurações e admin): leva para a lista de sites. */
export function BackNavItem({
  isCollapsed,
  onClick,
}: {
  isCollapsed?: boolean;
  onClick?: () => void;
}) {
  const { t, labels } = useMessages();
  const { renderUrl } = useNavigation();

  return (
    <div className={styles.group}>
      <NavItem
        href={renderUrl('/websites', false)}
        label={t(labels.back)}
        icon={<ArrowLeft />}
        isCollapsed={isCollapsed}
        onClick={onClick}
      />
    </div>
  );
}
