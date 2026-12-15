import { Column } from '@umami/react-zen';
import { WebsiteData } from './WebsiteData';
import { WebsiteEditForm } from './WebsiteEditForm';
import { WebsiteReplaySettings } from './WebsiteReplaySettings';
import { WebsiteShareForm } from './WebsiteShareForm';
import { WebsiteTrackingCode } from './WebsiteTrackingCode';

// As seções na ordem da L7.2, 24 entre elas. Cada seção é dona do próprio cartão (`Panel`).
export function WebsiteSettings({ websiteId }: { websiteId: string; openExternal?: boolean }) {
  return (
    <Column gap="6">
      <WebsiteEditForm websiteId={websiteId} />
      <WebsiteTrackingCode websiteId={websiteId} />
      <WebsiteReplaySettings websiteId={websiteId} />
      <WebsiteShareForm websiteId={websiteId} />
      <WebsiteData websiteId={websiteId} />
    </Column>
  );
}
