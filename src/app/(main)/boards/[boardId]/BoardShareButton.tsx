import { useMessages } from '@/components/hooks';
import { Share } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';
import { BoardShareDialog } from './BoardShareDialog';

export function BoardShareButton({ boardId }: { boardId: string }) {
  const { t, labels } = useMessages();

  return (
    <DialogButton icon={<Share />} label={t(labels.share)} size="G">
      <BoardShareDialog boardId={boardId} />
    </DialogButton>
  );
}
