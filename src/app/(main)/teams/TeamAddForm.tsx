import { FormField, TextField } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { UserSelect } from '@/components/input/UserSelect';

export function TeamAddForm({
  onSave,
  onClose,
  isAdmin,
}: {
  onSave: () => void;
  onClose: () => void;
  isAdmin: boolean;
}) {
  const { t, labels, getErrorMessage } = useMessages();
  const { mutateAsync, error } = useUpdateQuery('/teams');

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async () => {
        onSave?.();
        onClose?.();
      },
    });
  };

  return (
    <ModalForm onSubmit={handleSubmit} error={getErrorMessage(error)} onClose={onClose}>
      <FormField name="name" label={t(labels.name)}>
        <TextField autoComplete="off" />
      </FormField>
      {isAdmin && (
        <FormField name="ownerId" label={t(labels.teamOwner)}>
          <UserSelect buttonProps={{ style: { outline: 'none' } }} />
        </FormField>
      )}
    </ModalForm>
  );
}
