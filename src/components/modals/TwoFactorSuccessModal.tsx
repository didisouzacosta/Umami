'use client';
import { Button, Checkbox } from '@umami/react-zen';
import { useState } from 'react';
import { Modal, ModalFooter } from '@/components/ds/Modal';
import { useMessages } from '@/components/hooks';
import styles from './TwoFactorSuccessModal.module.css';

interface TwoFactorSuccessModalProps {
  backupCodes: string[];
  onClose: () => void;
}

export function TwoFactorSuccessModal({ backupCodes, onClose }: TwoFactorSuccessModalProps) {
  const { t, labels, messages } = useMessages();
  const [saved, setSaved] = useState(false);

  const handleDownload = () => {
    const content = [
      t(labels.twoFactorBackupFileTitle),
      t(messages.twoFactorBackupCodesOnce),
      '',
      ...backupCodes,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'umami-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal title={t(labels.twoFactorSuccessTitle)} size="M" isOpen isRequired fillPhone>
      <div className={styles.content}>
        <h3 className={styles.heading}>{t(labels.twoFactorSaveBackupCodes)}</h3>
        <p className={styles.description}>{t(messages.twoFactorBackupDescription)}</p>

        <div className={styles.codes}>
          {backupCodes.map((code, i) => (
            <code key={i} className={styles.code}>
              {code}
            </code>
          ))}
        </div>

        <Button variant="outline" className={styles.download} onPress={handleDownload}>
          {t(labels.twoFactorDownloadCodes)}
        </Button>

        <Checkbox isSelected={saved} onChange={setSaved}>
          {t(labels.twoFactorSavedCodes)}
        </Checkbox>
      </div>

      <ModalFooter>
        <Button variant="primary" onPress={onClose} isDisabled={!saved}>
          {t(labels.close)}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
