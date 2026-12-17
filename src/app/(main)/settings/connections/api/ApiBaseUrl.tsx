import { Panel } from '@/components/common/Panel';
import { CopyableValue } from '@/components/ds/CopyableValue';
import { useMessages } from '@/components/hooks';
import { connectionsApiMessages } from '@/components/messages';

export function ApiBaseUrl({ apiBaseUrl }: { apiBaseUrl: string }) {
  const { t } = useMessages();

  return (
    <Panel
      title={t(connectionsApiMessages.baseUrlTitle)}
      description={t(connectionsApiMessages.baseUrlDescription)}
    >
      <CopyableValue value={apiBaseUrl} />
    </Panel>
  );
}
