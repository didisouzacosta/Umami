'use client';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Image, LoadingButton } from '@umami/react-zen';
import { type ReactNode, useEffect, useState } from 'react';
import { OtpInput } from '@/components/common/OtpInput';
import { Alert } from '@/components/ds/Alert';
import { Modal, ModalFooter } from '@/components/ds/Modal';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { groupSecret } from '@/lib/two-factor/display';
import styles from './TwoFactorSetupModal.module.css';
import { TwoFactorSuccessModal } from './TwoFactorSuccessModal';

/** O passo, com o número num círculo; o leitor de tela ouve "Etapa 1". */
function Step({ number, label, title }: { number: number; label: string; title: ReactNode }) {
  return (
    <div className={styles.stepTitle}>
      <span className={styles.stepNumber} role="img" aria-label={label}>
        {number}
      </span>
      {title}
    </div>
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
      size="M"
      isOpen
      onOpenChange={isOpen => !isOpen && handleCancel()}
      isRequired={required}
      isCentered={required}
      isSending={isConfirming}
      fillPhone
    >
      <div className={styles.content}>
        <p className={styles.description}>
          {required && `${t(messages.twoFactorSetupRequiredDescription)} `}
          {t(messages.twoFactorSetupDescription)}
        </p>

        <section className={styles.step}>
          <Step number={1} label={t(labels.twoFactorStep1)} title={t(labels.twoFactorScanQr)} />
          <div className={styles.qrCode}>
            {qrCodeDataUrl && (
              <Image src={qrCodeDataUrl} alt="QR code" className={styles.qrImage} />
            )}
          </div>
          <div className={styles.secretGroup}>
            <p className={styles.hint}>
              {t(labels.twoFactorCantScan)} {t(labels.twoFactorManualEntry)}
            </p>
            <div className={styles.secret}>
              <code className={styles.manualKey}>{groupSecret(manualKey)}</code>
              <Button variant="outline" onPress={handleCopy}>
                {copied ? t(labels.twoFactorCodeCopied) : t(labels.twoFactorCopyCode)}
              </Button>
            </div>
          </div>
        </section>

        <hr className={styles.divider} />

        <section className={`${styles.step} ${styles.stepCode}`}>
          <Step number={2} label={t(labels.twoFactorStep2)} title={t(labels.twoFactorGetCode)} />
          <p className={styles.hint}>{t(labels.twoFactorEnterCode)}</p>
          <OtpInput
            value={otpValue}
            onChange={val => {
              setOtpValue(val);
              if (error) setError(null);
            }}
            onComplete={handleConfirm}
            readOnly={isConfirming}
          />
        </section>

        {error && <Alert variant="error" title={error} />}
      </div>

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
          className={required ? styles.wide : undefined}
        >
          {t(labels.confirm)}
        </LoadingButton>
      </ModalFooter>
    </Modal>
  );
}
