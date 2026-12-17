'use client';
import { Column } from '@umami/react-zen';
import { PageBody } from '@/components/common/PageBody';
import { PageHeader } from '@/components/common/PageHeader';
import { useConfig, useMessages } from '@/components/hooks';
import { connectionsApiMessages } from '@/components/messages';
import { getApiBaseUrl } from '@/lib/connections/api';
import { ApiAuthentication } from './ApiAuthentication';
import { ApiBaseUrl } from './ApiBaseUrl';
import { ApiCommonRoutes } from './ApiCommonRoutes';
import { ApiFirstRequest } from './ApiFirstRequest';
import styles from './ApiPage.module.css';
import { ApiResources } from './ApiResources';

export function ApiPage() {
  const { t, labels } = useMessages();
  const { cloudMode } = useConfig();

  if (cloudMode) {
    return null;
  }

  const apiBaseUrl = getApiBaseUrl(
    typeof window === 'undefined' ? '' : window.location.origin,
    process.env.basePath,
  );

  return (
    <PageBody>
      {/* O PageHeader já deixa 24 embaixo: fica fora do gap dos cartões. */}
      <div className={styles.page}>
        <PageHeader
          title={t(labels.api)}
          description={t(connectionsApiMessages.description)}
          wrapDescription
        />
      </div>
      <Column gap="6" className={styles.page}>
        <ApiBaseUrl apiBaseUrl={apiBaseUrl} />
        <ApiAuthentication />
        <ApiFirstRequest apiBaseUrl={apiBaseUrl} />
        <ApiCommonRoutes />
        <ApiResources />
      </Column>
    </PageBody>
  );
}
