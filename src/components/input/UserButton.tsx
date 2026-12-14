import {
  Button,
  Icon,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Row,
  SubmenuTrigger,
  Text,
  Tooltip,
  TooltipTrigger,
  useTheme,
} from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useConfig, useLoginQuery, useMessages } from '@/components/hooks';
import {
  BookText,
  ExternalLink,
  Globe,
  LifeBuoy,
  LockKeyhole,
  LogOut,
  Moon,
  Settings,
  Sun,
  SunMoon,
  UserCircle,
} from '@/components/icons';
import { LanguageMenu } from '@/components/input/LanguageMenu';
import { DOCS_URL } from '@/lib/constants';

export interface UserButtonProps {
  showText?: boolean;
  onClose?: () => void;
}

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

  const items = [
    cloudMode && {
      id: 'docs',
      label: t(labels.documentation),
      path: DOCS_URL,
      icon: <BookText />,
      target: '_blank',
      external: true,
    },
    cloudMode && {
      id: 'support',
      label: t(labels.support),
      path: getUrl('/settings/support'),
      icon: <LifeBuoy />,
    },
    !cloudMode &&
      user.isAdmin && {
        id: 'admin',
        label: t(labels.admin),
        path: '/admin',
        icon: <LockKeyhole />,
      },
    {
      id: 'separator',
      separator: true,
    },
    {
      id: 'logout',
      label: t(labels.logout),
      path: getUrl('/logout'),
      icon: <LogOut />,
      variant: 'danger',
    },
  ].filter(Boolean);

  const trigger = (
    <Button
      data-test="button-profile"
      variant="zero"
      aria-label={showText ? undefined : user.username}
      style={{
        display: 'flex',
        padding: 0,
        width: '100%',
        flexGrow: 1,
        justifyContent: 'flex-start',
      }}
    >
      <Row
        alignItems="center"
        flexGrow={1}
        width="100%"
        hover={{ backgroundColor: 'surface-sunken' }}
        borderRadius
        minHeight="40px"
        style={{ textWrap: 'nowrap', overflow: 'hidden' }}
      >
        <Row alignItems="center" gap padding>
          <Icon>
            <UserCircle />
          </Icon>
          {showText && <Text>{user.username}</Text>}
        </Row>
      </Row>
    </Button>
  );

  const menu = (
    <MenuTrigger>
      {trigger}
      <Menu>
        <MenuItem
          id="settings"
          icon={<Settings />}
          label={t(labels.settings)}
          onAction={() => handleNavigate(getUrl('/settings'))}
        />
        <SubmenuTrigger>
          <MenuItem id="language" icon={<Globe />} label={t(labels.language)} showSubMenuIcon />
          <LanguageMenu onSelect={() => onClose?.()} />
        </SubmenuTrigger>
        <SubmenuTrigger>
          <MenuItem id="theme" icon={<SunMoon />} label={t(labels.theme)} showSubMenuIcon />
          <Menu selectionMode="single" selectedKeys={new Set([theme])}>
            <MenuItem
              id="light"
              icon={<Sun />}
              label="Light"
              onAction={() => handleSelectTheme('light')}
            />
            <MenuItem
              id="dark"
              icon={<Moon />}
              label="Dark"
              onAction={() => handleSelectTheme('dark')}
            />
          </Menu>
        </SubmenuTrigger>
        {items.map(({ id, path, label, icon, separator, target, external, variant }: any) => {
          if (separator) {
            return <MenuSeparator key={id} />;
          }

          return (
            <MenuItem
              key={id}
              id={id}
              icon={icon}
              label={label}
              data-variant={variant}
              onAction={() => handleNavigate(path, target)}
            >
              {external && (
                <Icon color="muted" size="sm">
                  <ExternalLink />
                </Icon>
              )}
            </MenuItem>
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
      <div style={{ width: '100%' }}>{menu}</div>
      <Tooltip placement="right">{user.username}</Tooltip>
    </TooltipTrigger>
  );
}
