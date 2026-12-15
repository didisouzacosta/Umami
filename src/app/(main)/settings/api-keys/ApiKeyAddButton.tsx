import { useMessages, useModified } from '@/components/hooks';
import { Plus } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';
import { ApiKeyAddForm } from './ApiKeyAddForm';

export function ApiKeyAddButton({ onSave }: { onSave?: () => void }) {
  const { t, labels } = useMessages();
  const { touch } = useModified();

  const handleSave = () => {
    touch('api-keys');
    onSave?.();
  };

  return (
    <DialogButton icon={<Plus />} label={t(labels.createApiKey)} variant="primary" size="M">
      {({ close }) => <ApiKeyAddForm onSave={handleSave} onClose={close} />}
    </DialogButton>
  );
}
