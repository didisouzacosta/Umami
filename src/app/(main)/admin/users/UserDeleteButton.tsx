import { Button, Icon, Text } from '@umami/react-zen';
import { Confirmation } from '@/components/ds/Confirmation';
import { useLoginQuery, useMessages } from '@/components/hooks';
import { Trash } from '@/components/icons';
import { UserDeleteForm } from './UserDeleteForm';

export function UserDeleteButton({
  userId,
  username,
  onDelete,
}: {
  userId: string;
  username: string;
  onDelete?: () => void;
}) {
  const { t, labels } = useMessages();
  const { user } = useLoginQuery();

  return (
    <Confirmation
      isDanger
      title={t(labels.deleteUser)}
      trigger={
        <Button isDisabled={userId === user?.id} data-test="button-delete">
          <Icon size="sm">
            <Trash />
          </Icon>
          <Text>{t(labels.delete)}</Text>
        </Button>
      }
    >
      {({ close }) => (
        <UserDeleteForm userId={userId} username={username} onSave={onDelete} onClose={close} />
      )}
    </Confirmation>
  );
}
