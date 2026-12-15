import { Column, Label, Text, TextField } from '@umami/react-zen';
import { Panel } from '@/components/common/Panel';
import { useConfig, useMessages } from '@/components/hooks';
import { getTrackingCode } from '@/lib/tracking-code';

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
    <Panel>
      <Column gap>
        {showHeader && <Label>{t(labels.trackingCode)}</Label>}
        <Text color="muted">{t(messages.trackingCode)}</Text>
        <TextField
          value={code}
          isReadOnly
          allowCopy
          asTextArea
          resize="none"
          className="code-textarea"
        />
      </Column>
    </Panel>
  );
}
