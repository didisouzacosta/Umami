import {
  Button,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  SubmenuTrigger,
  Tooltip,
  TooltipTrigger,
  useTheme,
} from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useConfig, useLoginQuery, useMessages } from '@/components/hooks';
import { ExternalLink, Globe, LockKeyhole, LogOut, Moon, Settings2 } from '@/components/icons';
import { LanguageMenu } from '@/components/input/LanguageMenu';
import { UserCardContent } from '@/components/shell/UserCard';
import styles from '@/components/shell/UserCard.module.css';
import { getRoleLabel, getUserMenuItems, THEME_OPTIONS } from '@/components/shell/userMenu';

export interface UserButtonProps {
  showText?: boolean;
  onClose?: () => void;
}

const ICONS: Record<string, ReactNode> = {
  settings: <Settings2 />,
  admin: <LockKeyhole />,
  docs: <ExternalLink />,
  support: <ExternalLink />,
  logout: <LogOut />,
};

/**
 * Cartão do usuário no rodapé da sidebar (L5.2): avatar, nome e função, com o menu que abre para cima.
 * Recolhida, só o avatar, com o nome no tooltip. Os itens de cada papel vêm de `shell/userMenu`.
 */
export function UserButton({ showText = true, onClose }: UserButtonProps) {
  const { user } = useLoginQuery();
  const { cloudMode } = useConfig();
  const { t, labels } = useMessages();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const getUrl = (url: string) => {
    return cloudMode ? `${process.env.cloudUrl}${url}` : url;
  };

  const handleNavigate = (url: string, target?: string) => {
    onClose?.();

    if (target) {
      window.open(url, target);
    } else if (url.startsWith('http')) {
      window.location.href = url;
    } else {
      router.push(url);
    }
  };

  const handleSelectTheme = (key: 'light' | 'dark') => {
    setTheme(key);
    onClose?.();
  };

  const items = getUserMenuItems({ isAdmin: user.isAdmin, cloudMode: !!cloudMode, getUrl });

  const trigger = (
    <Button
      data-test="button-profile"
      variant="zero"
      aria-label={user.username}
      className={styles.card}
      data-collapsed={showText ? undefined : ''}
      // A largura também vai em linha: o teste herdado (jsdom) não lê o CSS Module.
      style={showText ? { width: '100%' } : undefined}
    >
      <UserCardContent
        name={user.username}
        role={t(labels[getRoleLabel(user.role)])}
        isCollapsed={!showText}
      />
    </Button>
  );

  const menu = (
    <MenuTrigger>
      {trigger}
      <Menu className={showText ? styles.menu : undefined}>
        {items.map(({ id, label, path, target }) => {
          if (id === 'separator') {
            return <MenuSeparator key={id} />;
          }

          if (id === 'language') {
            return (
              <SubmenuTrigger key={id}>
                <MenuItem id={id} icon={<Globe />} label={t(labels[label])} showSubMenuIcon />
                <LanguageMenu onSelect={() => onClose?.()} />
              </SubmenuTrigger>
            );
          }

          if (id === 'theme') {
            return (
              <SubmenuTrigger key={id}>
                <MenuItem id={id} icon={<Moon />} label={t(labels[label])} showSubMenuIcon />
                <Menu selectionMode="single" selectedKeys={new Set([theme])}>
                  {THEME_OPTIONS.map(option => (
                    <MenuItem
                      key={option.id}
                      id={option.id}
                      label={t(labels[option.label])}
                      onAction={() => handleSelectTheme(option.id)}
                    />
                  ))}
                </Menu>
              </SubmenuTrigger>
            );
          }

          return (
            <MenuItem
              key={id}
              id={id}
              icon={ICONS[id]}
              label={t(labels[label])}
              onAction={() => handleNavigate(path, target)}
            />
          );
        })}
      </Menu>
    </MenuTrigger>
  );

  if (showText) {
    return <div style={{ width: '100%' }}>{menu}</div>;
  }

  return (
    <TooltipTrigger delay={0}>
      <div>{menu}</div>
      <Tooltip placement="right">{user.username}</Tooltip>
    </TooltipTrigger>
  );
}
