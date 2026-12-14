import { Button, Dialog, Icon, Modal, Row } from '@umami/react-zen';
import { Edit, Trash } from 'lucide-react';
import { useState } from 'react';
import { ConfirmationForm } from '@/components/common/ConfirmationForm';
import { ControlledDialog } from '@/components/common/ControlledDialog';
import { useDeleteQuery, useMessages, useModified } from '@/components/hooks';
import { DialogButton } from '@/components/input/DialogButton';
import { SharedSharesTable } from '@/components/share/SharedSharesTable';
import { ShareEditForm } from './ShareEditForm';

export function SharesTable({ data = [] }: { data?: any[] }) {
  const { t, labels } = useMessages();
  const [editShareId, setEditShareId] = useState<string | null>(null);
  const [deleteShare, setDeleteShare] = useState<{ id: string; slug: string } | null>(null);

  return (
    <>
      <SharedSharesTable
        data={data}
        renderActions={({ id, slug }) => (
          <Row>
            <Button variant="quiet" aria-label={t(labels.edit)} onPress={() => setEditShareId(id)}>
              <Icon>
                <Edit />
              </Icon>
            </Button>
            <Button
              variant="quiet"
              aria-label={t(labels.delete)}
              onPress={() => setDeleteShare({ id, slug })}
            >
              <Icon>
                <Trash />
              </Icon>
            </Button>
          </Row>
        )}
      />
      <DialogButton
        title={t(labels.share)}
        size="M"
        isOpen={!!editShareId}
        onOpenChange={isOpen => !isOpen && setEditShareId(null)}
      >
        {editShareId && (
          <ShareEditForm shareId={editShareId} onClose={() => setEditShareId(null)} />
        )}
      </DialogButton>
      {deleteShare && (
        <ShareDeleteDialog
          share={deleteShare}
          onClose={() => setDeleteShare(null)}
          title={t(labels.confirm)}
          deleteLabel={t(labels.delete)}
        />
      )}
    </>
  );
}

function ShareDeleteDialog({
  share,
  onClose,
  title,
  deleteLabel,
}: {
  share: { id: string; slug: string } | null;
  onClose: () => void;
  title: string;
  deleteLabel: string;
}) {
  const { t, messages, getErrorMessage } = useMessages();
  const { mutateAsync, isPending, error } = useDeleteQuery(`/share/id/${share.id}`);
  const { touch } = useModified();

  const handleConfirm = async () => {
    if (!share) {
      return;
    }

    await mutateAsync(null, {
      onSuccess: () => {
        touch('shares');
        onClose();
      },
    });
  };

  return (
    <ControlledDialog>
      <Modal isOpen={!!share} onOpenChange={isOpen => !isOpen && onClose()}>
        <Dialog
          title={title}
          style={{
            width: '400px',
            maxHeight: 'min(80dvh, calc(100dvh - 40px))',
            overflowY: 'auto',
            padding: '32px',
          }}
        >
          {share && (
            <ConfirmationForm
              message={t.rich(messages.confirmRemove, {
                target: share.slug,
                b: chunks => <b>{chunks}</b>,
              })}
              isLoading={isPending}
              error={getErrorMessage(error)}
              onConfirm={handleConfirm}
              onClose={onClose}
              buttonLabel={deleteLabel}
              buttonVariant="danger"
            />
          )}
        </Dialog>
      </Modal>
    </ControlledDialog>
  );
}
