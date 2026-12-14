'use client';
import { SessionProfile } from '@/app/(main)/websites/[websiteId]/sessions/SessionProfile';
import { Modal } from '@/components/ds/Modal';
import { useMessages, useNavigation } from '@/components/hooks';
import { canViewSharedSession } from '@/lib/share';
import { useApp } from '@/store/app';

export function SessionModal({ websiteId }: { websiteId: string }) {
  const {
    router,
    pathname,
    query: { session },
    updateParams,
  } = useNavigation();
  const { t, labels } = useMessages();
  const isSharePage = pathname.includes('/share/');
  const shareParameters = useApp((state: any) => state.share?.parameters);
  const canViewSession = canViewSharedSession(shareParameters);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      router.replace(updateParams({ session: undefined }), { scroll: false });
    }
  };

  return (
    <Modal
      title={t(labels.session)}
      size="full"
      isOpen={!!session && canViewSession}
      onOpenChange={handleOpenChange}
    >
      {({ close }) => (
        <SessionProfile
          websiteId={websiteId}
          sessionId={session}
          showReplays={!isSharePage}
          onClose={close}
        />
      )}
    </Modal>
  );
}
