import { FormField, ListItem, Select } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { UserSelect } from '@/components/input/UserSelect';
import { ROLES } from '@/lib/constants';

const roles = [ROLES.teamManager, ROLES.teamMember, ROLES.teamViewOnly];

export function TeamMemberAddForm({
  teamId,
  onSave,
  onClose,
}: {
  teamId: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { t, labels, getErrorMessage } = useMessages();
  const { mutateAsync, error } = useUpdateQuery(`/teams/${teamId}/users`);

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async () => {
        onSave?.();
        onClose?.();
      },
    });
  };

  const renderRole = role => {
    switch (role) {
      case ROLES.teamManager:
        return t(labels.manager);
      case ROLES.teamMember:
        return t(labels.member);
      case ROLES.teamViewOnly:
        return t(labels.viewOnly);
    }
  };

  return (
    <ModalForm onSubmit={handleSubmit} error={getErrorMessage(error)} onClose={onClose}>
      <FormField name="userId" label={t(labels.username)} rules={{ required: 'Required' }}>
        <UserSelect teamId={teamId} />
      </FormField>
      <FormField name="role" label={t(labels.role)} rules={{ required: 'Required' }}>
        <Select>
          {roles.map(value => (
            <ListItem key={value} id={value}>
              {renderRole(value)}
            </ListItem>
          ))}
        </Select>
      </FormField>
    </ModalForm>
  );
}
