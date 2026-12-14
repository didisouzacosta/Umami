'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Modal } from '@/components/ds/Modal';
import { useMessages } from '@/components/hooks';
import { buildPath } from '@/lib/url';
import { SessionProfile } from './SessionProfile';

export function SessionProfileModal({
  websiteId,
  sessionId,
}: {
  websiteId: string;
  sessionId: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, labels } = useMessages();

  const closeModal = () => {
    const query = Object.fromEntries(searchParams.entries());
    delete query.session;

    router.replace(buildPath(`/websites/${websiteId}/sessions`, query), { scroll: false });
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      closeModal();
    }
  };

  return (
    <Modal title={t(labels.session)} size="full" isOpen onOpenChange={handleOpenChange}>
      <SessionProfile websiteId={websiteId} sessionId={sessionId} onClose={closeModal} />
    </Modal>
  );
}
