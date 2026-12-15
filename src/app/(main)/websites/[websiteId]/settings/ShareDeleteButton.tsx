import { Button } from '@umami/react-zen';
import { IconLabel } from '@/components/common/IconLabel';
import { Confirmation, ConfirmationForm } from '@/components/ds/Confirmation';
import { useDeleteQuery, useMessages, useModified } from '@/components/hooks';
import { Trash } from '@/components/icons';

export function ShareDeleteButton({
  shareId,
  slug,
  onSave,
}: {
  shareId: string;
  slug: string;
  onSave?: () => void;
}) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { mutateAsync, isPending, error } = useDeleteQuery(`/share/id/${shareId}`);
  const { touch } = useModified();

  const handleConfirm = async (close: () => void) => {
    await mutateAsync(null, {
      onSuccess: () => {
        touch('shares');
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
          message={t.rich(messages.confirmRemove, {
            target: slug,
            b: chunks => <b>{chunks}</b>,
          })}
          isLoading={isPending}
          error={getErrorMessage(error)}
          onConfirm={handleConfirm.bind(null, close)}
          onClose={close}
          buttonLabel={t(labels.delete)}
          loadingLabel={t(labels.deleting)}
        />
      )}
    </Confirmation>
  );
}
