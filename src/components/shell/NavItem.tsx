import { Icon, Tooltip, TooltipTrigger } from '@umami/react-zen';
import type { ReactNode } from 'react';
import Link from '@/components/common/Link';
import styles from './Sidebar.module.css';

export interface NavItemProps {
  href: string;
  label: string;
  icon: ReactNode;
  isActive?: boolean;
  /** Recolhido: só o ícone, com o rótulo no tooltip. */
  isCollapsed?: boolean;
  onClick?: () => void;
}

/** Item de navegação da L5.2: Completo ou Recolhido × Padrão, Hover ou Ativo. */
export function NavItem({ href, label, icon, isActive, isCollapsed, onClick }: NavItemProps) {
  const link = (
    <Link
      href={href}
      className={styles.item}
      aria-current={isActive ? 'page' : undefined}
      aria-label={isCollapsed ? label : undefined}
      onClick={onClick}
    >
      <Icon size="sm">{icon}</Icon>
      {!isCollapsed && <span className={styles.label}>{label}</span>}
    </Link>
  );

  if (!isCollapsed) {
    return link;
  }

  return (
    <TooltipTrigger delay={0}>
      {link}
      <Tooltip placement="right">{label}</Tooltip>
    </TooltipTrigger>
  );
}

/** Grupo de itens com o cabeçalho em overline; recolhido, uma divisória no lugar do cabeçalho. */
export function NavSection({
  label,
  isCollapsed,
  children,
}: {
  label?: string;
  isCollapsed?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={styles.group}>
      {label &&
        (isCollapsed ? (
          <div className={styles.divider} />
        ) : (
          <div className={styles.groupHeader}>{label}</div>
        ))}
      {children}
    </div>
  );
}
