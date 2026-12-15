import { CopyButton } from '@/components/common/CopyButton';
import { Panel } from '@/components/common/Panel';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { useConfig, useMessages } from '@/components/hooks';
import { getTrackingCode } from '@/lib/tracking-code';
import styles from './WebsiteSettingsCards.module.css';

/** O script do site, igual em Configurações e no modal "Adicionar site". */
export function useTrackingCode(websiteId: string, hostUrl?: string) {
  const config = useConfig();

  return getTrackingCode({
    websiteId,
    trackerScriptName: config?.trackerScriptName,
    cloudMode: !!config?.cloudMode,
    cloudUrl: process.env.cloudUrl,
    basePath: process.env.basePath,
    hostUrl,
    origin: typeof window === 'undefined' ? undefined : window.location?.origin,
  });
}

export function WebsiteTrackingCode({
  websiteId,
  hostUrl,
  showHeader = true,
}: {
  websiteId: string;
  hostUrl?: string;
  showHeader?: boolean;
}) {
  const { t, messages, labels } = useMessages();
  const code = useTrackingCode(websiteId, hostUrl);

  return (
    <Panel
      title={showHeader ? t(labels.trackingCode) : undefined}
      description={t(messages.trackingCodeHead)}
    >
      <CodeBlock
        caption={t(labels.html)}
        code={code}
        action={
          <span className={styles.codeAction}>
            <CopyButton value={code} label={t(labels.copy)} size="icon-xs" />
          </span>
        }
      />
    </Panel>
  );
}
