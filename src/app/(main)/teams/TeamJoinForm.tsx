import { FormField, TextField } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';

export function TeamJoinForm({ onSave, onClose }: { onSave: () => void; onClose: () => void }) {
  const { t, labels, getErrorMessage } = useMessages();
  const { mutateAsync, error, touch } = useUpdateQuery('/teams/join');

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async () => {
        touch('teams:members');
        onSave?.();
        onClose?.();
      },
    });
  };

  return (
    <ModalForm
      onSubmit={handleSubmit}
      error={getErrorMessage(error)}
      onClose={onClose}
      submitLabel={t(labels.join)}
    >
      <FormField
        label={t(labels.accessCode)}
        name="accessCode"
        rules={{ required: t(labels.required) }}
      >
        <TextField autoComplete="off" />
      </FormField>
    </ModalForm>
  );
}
