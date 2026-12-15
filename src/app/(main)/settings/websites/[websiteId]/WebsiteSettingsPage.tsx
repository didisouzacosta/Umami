'use client';
import { WebsiteSettings } from '@/app/(main)/websites/[websiteId]/settings/WebsiteSettings';
import { WebsiteProvider } from '@/app/(main)/websites/WebsiteProvider';
import Link from '@/components/common/Link';
import { SiteIcon } from '@/components/ds/SiteIcon';
import { useNavigation, useWebsite } from '@/components/hooks';
import { decodePunycodeDomain } from '@/lib/format';
import styles from './WebsiteSettingsPage.module.css';

// Configurações do site (E3.2.1, L7.2). A mesma página nas três rotas: `/websites/{id}/settings`,
// `/settings/websites/{id}` e `/admin/websites/{id}`. O breadcrumb faz o papel do antigo "voltar".
export function WebsiteSettingsPage({ websiteId }: { websiteId: string }) {
  return (
    <WebsiteProvider websiteId={websiteId}>
      <div className={styles.page}>
        <WebsiteSettingsHeader />
        <WebsiteSettings websiteId={websiteId} />
      </div>
    </WebsiteProvider>
  );
}

function WebsiteSettingsHeader() {
  const website = useWebsite();
  const { renderUrl } = useNavigation();
  const domain = decodePunycodeDomain(website?.domain);

  return (
    <header className={styles.header}>
      <SiteIcon name={website?.name} domain={website?.domain} size="xlarge" />
      <div className={styles.identity}>
        <h2 className={styles.name}>
          <Link href={renderUrl(`/websites/${website?.id}`)} className={styles.link}>
            {website?.name}
          </Link>
        </h2>
        {domain && <p className={styles.domain}>{domain}</p>}
      </div>
    </header>
  );
}
