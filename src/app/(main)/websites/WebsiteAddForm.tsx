import { FormField, TextField } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { DOMAIN_REGEX } from '@/lib/constants';

export function WebsiteAddForm({
  teamId,
  onSave,
  onClose,
  closeOnSave = true,
}: {
  teamId?: string;
  onSave?: (website: any) => void | Promise<void>;
  onClose?: () => void;
  closeOnSave?: boolean;
}) {
  const { t, labels, messages } = useMessages();
  const { mutateAsync, error } = useUpdateQuery('/websites', { teamId });

  const handleSubmit = async (data: any) => {
    const website = await mutateAsync(data);

    await onSave?.(website);

    if (closeOnSave) {
      onClose?.();
    }
  };

  return (
    <ModalForm onSubmit={handleSubmit} error={error?.message} onClose={onClose}>
      <FormField
        label={t(labels.name)}
        data-test="input-name"
        name="name"
        rules={{ required: t(labels.required) }}
      >
        <TextField autoComplete="off" />
      </FormField>

      <FormField
        label={t(labels.domain)}
        data-test="input-domain"
        name="domain"
        rules={{
          required: t(labels.required),
          pattern: { value: DOMAIN_REGEX, message: t(messages.invalidDomain) },
        }}
      >
        <TextField autoComplete="off" />
      </FormField>
    </ModalForm>
  );
}
