import { Button, Icon, Text } from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { Confirmation } from '@/components/ds/Confirmation';
import { useLoginQuery, useMessages, useModified } from '@/components/hooks';
import { LogOut } from '@/components/icons';
import { TeamLeaveForm } from './TeamLeaveForm';

export function TeamLeaveButton({ teamId, teamName }: { teamId: string; teamName: string }) {
  const { t, labels } = useMessages();
  const router = useRouter();
  const { user } = useLoginQuery();
  const { touch } = useModified();

  const handleLeave = async () => {
    touch('teams');
    router.push('/settings/teams');
  };

  return (
    <Confirmation
      title={t(labels.leaveTeam)}
      trigger={
        <Button>
          <Icon>
            <LogOut />
          </Icon>
          <Text>{t(labels.leave)}</Text>
        </Button>
      }
    >
      {({ close }) => (
        <TeamLeaveForm
          teamId={teamId}
          userId={user.id}
          teamName={teamName}
          onSave={handleLeave}
          onClose={close}
        />
      )}
    </Confirmation>
  );
}
