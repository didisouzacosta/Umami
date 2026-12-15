import { Button, FormField, Row, TextField } from '@umami/react-zen';
import { useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { Alert } from '@/components/ds/Alert';
import { ModalFooter } from '@/components/ds/Modal';
import { ModalForm } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery } from '@/components/hooks';

export function ApiKeyAddForm({ onSave, onClose }: { onSave: () => void; onClose: () => void }) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { mutateAsync, error } = useUpdateQuery('/me/api-keys');
  const [createdKey, setCreatedKey] = useState<string | null>(null);

  const handleSubmit = async (data: any) => {
    await mutateAsync(data, {
      onSuccess: async result => {
        setCreatedKey(result.key);
        onSave?.();
      },
    });
  };

  if (createdKey) {
    return (
      <>
        <Alert variant="warning" title={t(messages.apiKeyCreated)} />
        <Row alignItems="center" gap="2">
          <TextField value={createdKey} isReadOnly style={{ flex: 1, fontFamily: 'monospace' }} />
          <CopyButton value={createdKey} label={t(labels.copy)} />
        </Row>
        <ModalFooter>
          <Button variant="primary" onPress={onClose}>
            {t(labels.close)}
          </Button>
        </ModalFooter>
      </>
    );
  }

  return (
    <ModalForm onSubmit={handleSubmit} error={getErrorMessage(error)} onClose={onClose}>
      <FormField name="name" label={t(labels.name)}>
        <TextField autoComplete="off" autoFocus />
      </FormField>
    </ModalForm>
  );
}
