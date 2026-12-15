import { Button, Icon, Row } from '@umami/react-zen';
import { Pencil, Trash } from 'lucide-react';
import { useState } from 'react';
import { Confirmation, ConfirmationForm } from '@/components/ds/Confirmation';
import { Modal } from '@/components/ds/Modal';
import { useDeleteQuery, useMessages, useModified } from '@/components/hooks';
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
                <Pencil />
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
      <Modal
        title={t(labels.share)}
        size="M"
        fillPhone
        isOpen={!!editShareId}
        onOpenChange={open => !open && setEditShareId(null)}
      >
        {editShareId && (
          <ShareEditForm shareId={editShareId} onClose={() => setEditShareId(null)} />
        )}
      </Modal>
      <Confirmation
        isDanger
        title={t(labels.confirm)}
        isOpen={!!deleteShare}
        onOpenChange={open => !open && setDeleteShare(null)}
      >
        {deleteShare && <ShareDeleteForm {...deleteShare} onClose={() => setDeleteShare(null)} />}
      </Confirmation>
    </>
  );
}

function ShareDeleteForm({ id, slug, onClose }: { id: string; slug: string; onClose: () => void }) {
  const { t, labels, messages } = useMessages();
  const { mutateAsync, isPending, error } = useDeleteQuery(`/share/id/${id}`);
  const { touch } = useModified();

  const handleConfirm = async () => {
    await mutateAsync(null, {
      onSuccess: () => {
        touch('shares');
        onClose();
      },
    });
  };

  return (
    <ConfirmationForm
      message={t.rich(messages.confirmRemove, {
        target: slug,
        b: chunks => <b>{chunks}</b>,
      })}
      isLoading={isPending}
      error={error}
      onConfirm={handleConfirm}
      onClose={onClose}
      buttonLabel={t(labels.delete)}
      loadingLabel={t(labels.deleting)}
    />
  );
}
