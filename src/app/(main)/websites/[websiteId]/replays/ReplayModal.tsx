'use client';
import { ReplayPlayback } from '@/app/(main)/websites/[websiteId]/replays/[replayId]/ReplayPlayback';
import { Modal } from '@/components/ds/Modal';
import { useMessages, useNavigation } from '@/components/hooks';
import { buildPath } from '@/lib/url';
import type { ReplaySource } from '@/store/replays';

export interface ReplayModalProps {
  websiteId: string;
  replayId?: string;
  replaySource?: ReplaySource;
}

export function ReplayModal({ websiteId, replayId, replaySource }: ReplayModalProps) {
  const {
    router,
    query: { replay },
    searchParams,
    updateParams,
  } = useNavigation();
  const { t, labels } = useMessages();
  const activeReplayId = replayId || replay;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      if (replayId) {
        const query = Object.fromEntries(searchParams.entries());
        delete query.replay;

        router.push(buildPath(`/websites/${websiteId}/replays`, query), { scroll: false });
      } else {
        router.push(updateParams({ replay: undefined }), { scroll: false });
      }
    }
  };

  return (
    <Modal
      title={t(labels.replay)}
      size="full"
      isOpen={!!activeReplayId}
      onOpenChange={handleOpenChange}
    >
      {activeReplayId && (
        <ReplayPlayback
          websiteId={websiteId}
          replayId={activeReplayId}
          replaySource={replaySource}
        />
      )}
    </Modal>
  );
}
