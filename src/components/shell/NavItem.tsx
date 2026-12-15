import { cn, Icon, Tooltip, TooltipTrigger } from '@umami/react-zen';
import type { ReactNode } from 'react';
import Link from '@/components/common/Link';
import { ChevronDown } from '@/components/icons';
import styles from './Sidebar.module.css';

export interface NavItemProps {
  href: string;
  label: string;
  icon: ReactNode;
  isActive?: boolean;
  /** Recolhido: só o ícone, com o rótulo no tooltip. */
  isCollapsed?: boolean;
  /** Selo depois do rótulo (por exemplo, "nuvem"). */
  badge?: string;
  onClick?: () => void;
}

/** Item de navegação da L5.2: Completo ou Recolhido × Padrão, Hover ou Ativo. */
export function NavItem({
  href,
  label,
  icon,
  isActive,
  isCollapsed,
  badge,
  onClick,
}: NavItemProps) {
  const link = (
    <Link
      href={href}
      className={styles.item}
      aria-current={isActive ? 'page' : undefined}
      aria-label={isCollapsed ? (badge ? `${label} · ${badge}` : label) : undefined}
      onClick={onClick}
    >
      <Icon size="sm">{icon}</Icon>
      {!isCollapsed && <span className={styles.label}>{label}</span>}
      {!isCollapsed && badge && <span className={styles.badge}>· {badge}</span>}
    </Link>
  );

  if (!isCollapsed) {
    return link;
  }

  return (
    <TooltipTrigger delay={0}>
      {link}
      <Tooltip placement="right">{badge ? `${label} · ${badge}` : label}</Tooltip>
    </TooltipTrigger>
  );
}

/**
 * Grupo de itens com o cabeçalho em overline; recolhido, uma divisória no lugar do cabeçalho.
 * Com `onToggle`, o cabeçalho vira um botão que abre e fecha o grupo (a sidebar recolhida mostra
 * sempre todos os itens).
 */
export function NavSection({
  label,
  isCollapsed,
  isOpen = true,
  onToggle,
  children,
}: {
  label?: string;
  isCollapsed?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
  children: ReactNode;
}) {
  const header = isCollapsed ? (
    <div className={styles.divider} />
  ) : onToggle ? (
    <button
      type="button"
      className={cn(styles.groupHeader, styles.groupToggle)}
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      <span>{label}</span>
      <span className={styles.chevron}>
        <Icon size="sm">
          <ChevronDown />
        </Icon>
      </span>
    </button>
  ) : (
    <div className={styles.groupHeader}>{label}</div>
  );

  return (
    <div className={styles.group}>
      {label && header}
      {(isCollapsed || isOpen) && children}
    </div>
  );
}
