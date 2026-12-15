import { Button, Column, Row } from '@umami/react-zen';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from '@/components/ds/Alert';
import { useMessages } from '@/components/hooks';
import { REPO_URL, VERSION_CHECK } from '@/lib/constants';
import { setItem } from '@/lib/storage';
import { checkVersion, useVersion } from '@/store/version';
import styles from './UpdateNotice.module.css';
import { shouldShowUpdateNotice } from './update-notice';

export function UpdateNotice({ user, config }) {
  const { t, labels, messages } = useMessages();
  const { latest, checked, hasUpdate, releaseUrl } = useVersion();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(checked);

  const allowUpdate = shouldShowUpdateNotice({
    nodeEnv: process.env.NODE_ENV,
    isAdmin: user?.isAdmin,
    updatesDisabled: config?.updatesDisabled,
    privateMode: config?.privateMode,
    pathname,
    cloudMode: process.env.cloudMode,
    dismissed,
  });

  const updateCheck = useCallback(() => {
    setItem(VERSION_CHECK, { version: latest, time: Date.now() });
  }, [latest]);

  function handleViewClick() {
    updateCheck();
    setDismissed(true);
    open(releaseUrl || REPO_URL, '_blank');
  }

  function handleDismissClick() {
    updateCheck();
    setDismissed(true);
  }

  useEffect(() => {
    if (allowUpdate) {
      checkVersion();
    }
  }, [allowUpdate]);

  if (!allowUpdate || !hasUpdate) {
    return null;
  }

  return (
    <Column
      justifyContent="center"
      alignItems="center"
      position="fixed"
      top="calc(var(--spacing) * 4)"
      width="100%"
      paddingX="4"
      zIndex={200}
      pointerEvents="none"
    >
      <Row width="100%" maxWidth="600px" pointerEvents="auto">
        <Alert
          className={styles.alert}
          title={t(messages.newVersionAvailable, { version: `v${latest}` })}
          actions={
            <>
              <Button variant="outline" size="sm" onPress={handleViewClick}>
                {t(labels.viewDetails)}
              </Button>
              <Button variant="quiet" size="sm" onPress={handleDismissClick}>
                {t(labels.dismiss)}
              </Button>
            </>
          }
        />
      </Row>
    </Column>
  );
}
