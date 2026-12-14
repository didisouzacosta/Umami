import {
  Button,
  Icon,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
} from '@umami/react-zen';
import { Fragment } from 'react';
import { useLoginQuery, useMessages, useNavigation } from '@/components/hooks';
import { LockKeyhole, LogOut, UserCircle } from '@/components/icons';

export function ProfileButton() {
  const { t, labels } = useMessages();
  const { user } = useLoginQuery();
  const { renderUrl, router } = useNavigation();

  const items = [
    {
      id: 'settings',
      label: t(labels.profile),
      path: renderUrl('/settings/profile'),
      icon: <UserCircle />,
    },
    user.isAdmin &&
      !process.env.cloudMode && {
        id: 'admin',
        label: t(labels.admin),
        path: '/admin',
        icon: <LockKeyhole />,
      },
    {
      id: 'logout',
      label: t(labels.logout),
      path: '/logout',
      icon: <LogOut />,
      separator: true,
      variant: 'danger',
    },
  ].filter(n => n);

  return (
    <MenuTrigger>
      <Button data-test="button-profile" variant="quiet">
        <Icon>
          <UserCircle />
        </Icon>
      </Button>
      <Menu>
        <MenuSection title={user.username}>
          <MenuSeparator />
          {items.map(({ id, path, label, icon, separator, variant }) => {
            return (
              <Fragment key={id}>
                {separator && <MenuSeparator />}
                <MenuItem
                  id={id}
                  icon={icon}
                  label={label}
                  data-variant={variant}
                  onAction={() => router.push(path)}
                />
              </Fragment>
            );
          })}
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}
