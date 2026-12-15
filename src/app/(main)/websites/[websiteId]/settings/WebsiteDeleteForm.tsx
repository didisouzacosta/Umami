import { ConfirmationForm } from '@/components/ds/Confirmation';
import { useDeleteQuery, useMessages, useWebsite } from '@/components/hooks';

const CONFIRM_VALUE = 'DELETE';

export function WebsiteDeleteForm({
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
  const { mutateAsync, isPending, error, touch } = useDeleteQuery(`/websites/${websiteId}`);

  const handleConfirm = async () => {
    await mutateAsync(null, {
      onSuccess: async () => {
        touch('websites');
        touch(`websites:${websiteId}`);
        onSave?.();
        onClose?.();
      },
    });
  };

  return (
    <ConfirmationForm
      message={t(messages.deleteWebsiteConfirm, { name: website?.name })}
      confirmationValue={CONFIRM_VALUE}
      fieldLabel={t(labels.typeToConfirm, { confirmation: CONFIRM_VALUE })}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={isPending}
      error={error}
      buttonLabel={t(labels.delete)}
      loadingLabel={t(labels.deleting)}
    />
  );
}
