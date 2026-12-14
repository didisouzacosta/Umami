import { Button } from '@umami/react-zen';
import { IconLabel } from '@/components/common/IconLabel';
import { Confirmation, ConfirmationForm } from '@/components/ds/Confirmation';
import { useDeleteQuery, useMessages } from '@/components/hooks';
import { Trash } from '@/components/icons';

export function AnnotationDeleteButton({
  annotationId,
  websiteId,
  onSave,
}: {
  annotationId: string;
  websiteId: string;
  onSave?: () => void;
}) {
  const { t, labels, messages } = useMessages();
  const { mutateAsync, isPending, error, touch } = useDeleteQuery(
    `/websites/${websiteId}/annotations/${annotationId}`,
  );

  const handleConfirm = async (close: () => void) => {
    await mutateAsync(null, {
      onSuccess: () => {
        touch('annotations');
        onSave?.();
        close();
      },
    });
  };

  return (
    <Confirmation
      isDanger
      title={t(labels.confirm)}
      trigger={
        <Button variant="quiet">
          <IconLabel icon={<Trash />} />
        </Button>
      }
    >
      {({ close }) => (
        <ConfirmationForm
          message={t(messages.confirmDelete, { target: t(labels.note) })}
          isLoading={isPending}
          error={error}
          onConfirm={handleConfirm.bind(null, close)}
          onClose={close}
          buttonLabel={t(labels.delete)}
          loadingLabel={t(labels.deleting)}
        />
      )}
    </Confirmation>
  );
}
