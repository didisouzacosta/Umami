import { ConfirmationForm } from '@/components/ds/Confirmation';
import { useMessages, useUpdateQuery, useWebsite } from '@/components/hooks';

const CONFIRM_VALUE = 'RESET';

export function WebsiteResetForm({
  websiteId,
  onSave,
  onClose,
}: {
  websiteId: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { t, labels, messages } = useMessages();
  const website = useWebsite();
  const { mutateAsync, isPending, error } = useUpdateQuery(`/websites/${websiteId}/reset`);

  const handleConfirm = async () => {
    await mutateAsync(null, {
      onSuccess: async () => {
        onSave?.();
        onClose?.();
      },
    });
  };

  return (
    <ConfirmationForm
      message={t(messages.resetWebsiteConfirm, { name: website?.name })}
      confirmationValue={CONFIRM_VALUE}
      fieldLabel={t(labels.typeToConfirm, { confirmation: CONFIRM_VALUE })}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={isPending}
      error={error}
      buttonLabel={t(labels.reset)}
    />
  );
}
