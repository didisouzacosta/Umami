import {
  Button,
  Icon,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  Row,
  Text,
} from '@umami/react-zen';
import { ArrowRight } from 'lucide-react';
import type { Key } from 'react';
import { IconLabel } from '@/components/common/IconLabel';
import { useLoginQuery, useMessages, useNavigation } from '@/components/hooks';
import { ChevronDown, User, Users } from '@/components/icons';
import styles from '@/components/shell/TopBar.module.css';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { removeItem } from '@/lib/storage';

/** Primeiro nível do breadcrumb da barra: o time atual (ou a conta) e o menu para trocar. */
export function TeamsButton() {
  const { user } = useLoginQuery();
  const { t, labels } = useMessages();
  const { teamId, router } = useNavigation();
  const team = user?.teams?.find(({ id }) => id === teamId);
  const selectedKeys = new Set([teamId || 'user']);
  const label = teamId ? team?.name : user.username;

  const cloudMode = !!process.env.cloudMode;

  const getUrl = (url: string) => {
    return cloudMode ? `${process.env.cloudUrl}${url}` : url;
  };

  const handleNavigate = (url: string) => {
    if (cloudMode) {
      window.location.href = url;
    } else {
      router.push(url);
    }
  };

  const handleAction = async (key: Key) => {
    if (key === 'user') {
      removeItem(LAST_TEAM_CONFIG);
      if (cloudMode) {
        window.location.href = '/';
      } else {
        router.push('/');
      }
    }
  };

  return (
    <MenuTrigger>
      <Button variant="quiet" className={styles.segment}>
        <Icon size="sm">{teamId ? <Users /> : <User />}</Icon>
        <span className={styles.label}>{label}</span>
        <Icon size="sm" className={styles.chevron}>
          <ChevronDown />
        </Icon>
      </Button>
      <Menu selectionMode="single" selectedKeys={selectedKeys}>
        <MenuSection title={t(labels.myAccount)}>
          <MenuItem id="user" onAction={handleAction}>
            <IconLabel icon={<User />} label={user.username} />
          </MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuSection title={t(labels.teams)}>
          {user?.teams?.map(({ id, name, billingStatus }) => (
            <MenuItem
              key={id}
              id={id}
              onAction={() => handleNavigate(getUrl(`/teams/${id}`))}
              style={billingStatus === 'past_due' ? { opacity: 0.5 } : undefined}
            >
              <IconLabel icon={<Users />} label={name} />
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem id="manage-teams" onAction={() => handleNavigate(getUrl('/settings/teams'))}>
            <Row alignItems="center" justifyContent="space-between" gap width="100%">
              <Text align="center">Manage teams</Text>
              <Icon>
                <ArrowRight />
              </Icon>
            </Row>
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}
