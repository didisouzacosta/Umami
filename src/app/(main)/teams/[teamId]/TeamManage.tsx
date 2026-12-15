import { Button } from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { ActionForm } from '@/components/common/ActionForm';
import { Confirmation } from '@/components/ds/Confirmation';
import { useMessages, useModified } from '@/components/hooks';
import { TeamDeleteForm } from './TeamDeleteForm';

export function TeamManage({ teamId }: { teamId: string }) {
  const { t, labels, messages } = useMessages();
  const router = useRouter();
  const { touch } = useModified();

  const handleLeave = async () => {
    touch('teams');
    router.push('/settings/teams');
  };

  return (
    <ActionForm label={t(labels.deleteTeam)} description={t(messages.deleteTeamWarning)}>
      <Confirmation
        isDanger
        title={t(labels.deleteTeam)}
        trigger={<Button variant="danger">{t(labels.delete)}</Button>}
      >
        {({ close }) => <TeamDeleteForm teamId={teamId} onSave={handleLeave} onClose={close} />}
      </Confirmation>
    </ActionForm>
  );
}
