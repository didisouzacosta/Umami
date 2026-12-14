'use client';
import { Button, Column, Form, FormSubmitButton, Text } from '@umami/react-zen';
import { useState } from 'react';
import { OtpInput } from '@/components/common/OtpInput';
import { Modal, ModalFooter } from '@/components/ds/Modal';
import { useMessages, useUpdateQuery } from '@/components/hooks';

interface TwoFactorDisableModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function TwoFactorDisableModal({ onClose, onSuccess }: TwoFactorDisableModalProps) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const [otpValue, setOtpValue] = useState('');
  const { mutateAsync: disable, error, isPending, reset } = useUpdateQuery('/2fa/disable');

  const handleSubmit = async () => {
    await disable({ token: otpValue }, { onSuccess }).catch(() => {});
  };

  const resetError = () => {
    if (error) reset();
  };

  return (
    <Modal
      title={t(labels.twoFactorDisableTitle)}
      size="P"
      isOpen
      onOpenChange={isOpen => !isOpen && onClose()}
      isSending={isPending}
    >
      <Text>{t(messages.twoFactorDisableDescription)}</Text>
      <Form onSubmit={handleSubmit} error={getErrorMessage(error)}>
        <Column gap="1">
          <Text size="sm">{t(labels.twoFactorEnterCode)}</Text>
          <OtpInput
            value={otpValue}
            onChange={val => {
              setOtpValue(val);
              resetError();
            }}
            disabled={isPending}
          />
        </Column>
        <ModalFooter>
          <Button variant="outline" onPress={onClose} isDisabled={isPending}>
            {t(labels.cancel)}
          </Button>
          <FormSubmitButton
            variant="danger"
            isLoading={isPending}
            isDisabled={isPending || otpValue.length !== 6 || !!error}
          >
            {t(labels.twoFactorDisable)}
          </FormSubmitButton>
        </ModalFooter>
      </Form>
    </Modal>
  );
}
