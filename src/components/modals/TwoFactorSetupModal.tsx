'use client';
import { useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Code,
  Column,
  Icon,
  Image,
  LoadingButton,
  Row,
  Tag,
  TagGroup,
  Text,
} from '@umami/react-zen';
import { LucideCopy } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { OtpInput } from '@/components/common/OtpInput';
import { Alert } from '@/components/ds/Alert';
import { Modal, ModalFooter } from '@/components/ds/Modal';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import styles from './TwoFactorSetupModal.module.css';
import { TwoFactorSuccessModal } from './TwoFactorSuccessModal';

function Step({
  tag,
  title,
  details,
  children,
}: {
  tag: string;
  title: string;
  details: string;
  children: ReactNode;
}) {
  return (
    <Column gap="5">
      <Column gap="3">
        <Row gap="3" alignItems="center">
          <TagGroup>
            <Tag variant="primary">{tag}</Tag>
          </TagGroup>
          <Text weight="bold">{title}</Text>
        </Row>
        <Text>{details}</Text>
      </Column>
      {children}
    </Column>
  );
}

interface TwoFactorSetupModalProps {
  required: boolean;
  /** Do envio do código até os códigos de backup serem fechados, o modal não pode sair da tela. */
  onHoldChange?: (isHeld: boolean) => void;
  onClose?: () => void;
}

export function TwoFactorSetupModal({ required, onHoldChange, onClose }: TwoFactorSetupModalProps) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [manualKey, setManualKey] = useState<string | null>(null);
  const [otpValue, setOtpValue] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const queryClient = useQueryClient();
  const { mutate: initiate } = useUpdateQuery('/2fa/setup/initiate');
  const { mutateAsync: confirm, isPending: isConfirming } = useUpdateQuery('/2fa/setup/confirm');
  const { mutate: cancel } = useUpdateQuery('/2fa/setup/cancel');

  useEffect(() => {
    initiate(
      {},
      {
        onSuccess: (data: any) => {
          setQrCodeDataUrl(data.qrCodeDataUrl);
          setManualKey(data.manualKey);
        },
        onError: (err: any) => setError(getErrorMessage(err) || t(messages.error)),
      },
    );
  }, []);

  const handleConfirm = async (value?: string) => {
    const token = value ?? otpValue;
    if (token.length !== 6) return;
    setError(null);
    onHoldChange?.(true);
    try {
      const data: any = await confirm({ token });
      setBackupCodes(data.backupCodes);
    } catch (err: any) {
      onHoldChange?.(false);
      setOtpValue('');
      setError(getErrorMessage(err) || t(messages.error));
    }
  };

  const handleCancel = async () => {
    cancel({});
    onClose?.();
  };

  const handleCopy = () => {
    if (manualKey) {
      navigator.clipboard.writeText(manualKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (backupCodes) {
    return (
      <TwoFactorSuccessModal
        backupCodes={backupCodes}
        onClose={() => {
          queryClient.invalidateQueries({ queryKey: ['2fa-status'] });
          onClose?.();
        }}
      />
    );
  }

  return (
    <Modal
      title={t(labels.twoFactorSetupTitle)}
      size="G"
      isOpen
      onOpenChange={isOpen => !isOpen && handleCancel()}
      isRequired={required}
      isSending={isConfirming}
      bodyClassName={styles.body}
    >
      <Text>
        {required && `${t(messages.twoFactorSetupRequiredDescription)} `}
        {t(messages.twoFactorSetupDescription)}
      </Text>

      {/* Step 1 - Scan QR Code */}
      <Step
        tag={t(labels.twoFactorStep1)}
        title={t(labels.twoFactorScanQr)}
        details={t(messages.twoFactorStep1Description)}
      >
        <div className={styles.keyCard}>
          {qrCodeDataUrl && (
            <Image
              src={qrCodeDataUrl}
              alt="QR code"
              className={styles.qrCodeImage}
              borderRadius="lg"
            />
          )}
          <Column gap="2" minWidth="0">
            <Text weight="bold">{t(labels.twoFactorCantScan)}</Text>
            <Text size="sm">{t(labels.twoFactorManualEntry)}</Text>
            <Code className={styles.manualKey}>{manualKey}</Code>
            <div>
              <Button variant="outline" onPress={handleCopy}>
                <Icon size="sm">
                  <LucideCopy />
                </Icon>
                {copied ? t(labels.twoFactorCodeCopied) : t(labels.twoFactorCopyCode)}
              </Button>
            </div>
          </Column>
        </div>
      </Step>

      {/* Step 2 - Enter Verification Code */}
      <Step
        tag={t(labels.twoFactorStep2)}
        title={t(labels.twoFactorGetCode)}
        details={t(messages.twoFactorStep2Description)}
      >
        <Column gap="3.5">
          <Text size="sm" weight="bold">
            {t(labels.twoFactorEnterCode)}
          </Text>
          <OtpInput
            value={otpValue}
            onChange={val => {
              setOtpValue(val);
              if (error) setError(null);
            }}
            onComplete={handleConfirm}
            readOnly={isConfirming}
          />
        </Column>
      </Step>

      {error && <Alert variant="error" title={error} />}

      <ModalFooter>
        {!required && (
          <Button variant="outline" onPress={handleCancel} isDisabled={isConfirming}>
            {t(labels.cancel)}
          </Button>
        )}
        <LoadingButton
          variant="primary"
          onPress={() => handleConfirm()}
          isLoading={isConfirming}
          isDisabled={otpValue.length !== 6 || isConfirming || !!error}
        >
          {t(labels.confirm)}
        </LoadingButton>
      </ModalFooter>
    </Modal>
  );
}
