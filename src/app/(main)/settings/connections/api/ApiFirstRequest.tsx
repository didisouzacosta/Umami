import { CopyButton } from '@/components/common/CopyButton';
import { Panel } from '@/components/common/Panel';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { useMessages } from '@/components/hooks';
import { connectionsApiMessages } from '@/components/messages';
import { CURL_RESPONSE_EXAMPLE, getCurlExample } from '@/lib/connections/api';
import styles from './ApiPage.module.css';

export function ApiFirstRequest({ apiBaseUrl }: { apiBaseUrl: string }) {
  const { t, labels } = useMessages();
  const curl = getCurlExample(apiBaseUrl);
  const copy = (value: string) => (
    <CopyButton value={value} label={t(labels.copy)} size="icon-xs" tone="success" />
  );

  return (
    <Panel
      title={t(connectionsApiMessages.firstRequestTitle)}
      description={t(connectionsApiMessages.firstRequestDescription)}
    >
      <CodeBlock caption={t(connectionsApiMessages.terminal)} code={curl} action={copy(curl)} />
      <div className={styles.group}>
        <h3 className={styles.subheading}>{t(connectionsApiMessages.response)}</h3>
        <CodeBlock
          caption="JSON"
          code={CURL_RESPONSE_EXAMPLE}
          action={copy(CURL_RESPONSE_EXAMPLE)}
        />
      </div>
    </Panel>
  );
}
