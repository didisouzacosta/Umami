import {
  Button,
  Icon,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
} from '@umami/react-zen';
import { useLoginQuery, useMessages, useNavigation } from '@/components/hooks';
import { ChevronDown, Settings2, User, Users } from '@/components/icons';
import menuStyles from '@/components/shell/TeamMenu.module.css';
import styles from '@/components/shell/TopBar.module.css';
import {
  ACCOUNT_KEY,
  getTeamItems,
  getTeamMenuSelection,
  leaveTeam,
} from '@/components/shell/teamMenu';

/** Primeiro nível do breadcrumb da barra: o time atual (ou a conta) e o menu para trocar. */
export function TeamsButton() {
  const { user } = useLoginQuery();
  const { t, labels } = useMessages();
  const { teamId, router } = useNavigation();
  const team = user?.teams?.find(({ id }) => id === teamId);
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

  const handleAccount = () =>
    leaveTeam({
      cloudMode,
      push: url => router.push(url),
      assign: url => {
        window.location.href = url;
      },
    });

  return (
    <MenuTrigger>
      <Button variant="quiet" className={styles.segment}>
        <Icon size="sm">{teamId ? <Users /> : <User />}</Icon>
        <span className={styles.label}>{label}</span>
        <Icon size="sm" className={styles.chevron}>
          <ChevronDown />
        </Icon>
      </Button>
      <Menu
        selectionMode="single"
        selectedKeys={getTeamMenuSelection(teamId)}
        className={menuStyles.menu}
      >
        <MenuItem
          id={ACCOUNT_KEY}
          icon={<User />}
          label={t(labels.myAccount)}
          onAction={handleAccount}
        />
        <MenuSeparator />
        <MenuSection title={t(labels.teams)}>
          {getTeamItems(user?.teams, getUrl).map(({ id, name, href, isDimmed }) => (
            <MenuItem
              key={id}
              id={id}
              icon={<Users />}
              label={name}
              className={isDimmed ? menuStyles.dimmed : undefined}
              onAction={() => handleNavigate(href)}
            />
          ))}
        </MenuSection>
        <MenuSeparator />
        <MenuItem
          id="manage-teams"
          icon={<Settings2 />}
          label={t(labels.manageTeams)}
          onAction={() => handleNavigate(getUrl('/settings/teams'))}
        />
      </Menu>
    </MenuTrigger>
  );
}
