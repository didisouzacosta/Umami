import { WebsiteExpandedView } from '@/app/(main)/websites/[websiteId]/WebsiteExpandedView';
import { Modal } from '@/components/ds/Modal';
import { useMessages, useNavigation } from '@/components/hooks';
import styles from './ExpandedViewModal.module.css';

export function ExpandedViewModal({
  websiteId,
  excludedIds,
}: {
  websiteId: string;
  excludedIds?: string[];
}) {
  const {
    router,
    query: { view },
    updateParams,
  } = useNavigation();
  const { t, labels } = useMessages();
  const title = view && (view === 'fullPath' ? t(labels.url) : t(labels[view]));

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      router.push(updateParams({ view: undefined }), { scroll: false });
    }
  };

  return (
    <Modal
      title={title}
      size="full"
      isOpen={!!view}
      onOpenChange={handleOpenChange}
      bodyClassName={styles.body}
    >
      <WebsiteExpandedView
        websiteId={websiteId}
        view={view}
        title={title}
        excludedIds={excludedIds}
      />
    </Modal>
  );
}
