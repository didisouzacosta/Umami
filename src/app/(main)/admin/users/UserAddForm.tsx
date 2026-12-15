import { FormField, ListItem, Select, TextField } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { ROLES } from '@/lib/constants';

export function UserAddForm({ onSave, onClose }) {
  const { mutateAsync, error } = useUpdateQuery(`/users`);
  const { t, labels, getErrorMessage } = useMessages();

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async () => {
        onSave(data);
        onClose();
      },
    });
  };

  return (
    <ModalForm onSubmit={handleSubmit} error={getErrorMessage(error)} onClose={onClose}>
      <FormField
        label={t(labels.username)}
        name="username"
        rules={{ required: t(labels.required) }}
      >
        <TextField autoComplete="new-username" data-test="input-username" />
      </FormField>
      <FormField label={t(labels.email)} name="email" rules={{ required: t(labels.required) }}>
        <TextField type="email" autoComplete="off" data-test="input-email" />
      </FormField>
      <FormField label={t(labels.role)} name="role" rules={{ required: t(labels.required) }}>
        <Select>
          <ListItem id={ROLES.viewOnly} data-test="dropdown-item-viewOnly">
            {t(labels.viewOnly)}
          </ListItem>
          <ListItem id={ROLES.user} data-test="dropdown-item-user">
            {t(labels.user)}
          </ListItem>
          <ListItem id={ROLES.admin} data-test="dropdown-item-admin">
            {t(labels.admin)}
          </ListItem>
        </Select>
      </FormField>
    </ModalForm>
  );
}
