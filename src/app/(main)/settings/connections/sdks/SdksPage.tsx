'use client';
import { useState } from 'react';
import { WebsiteAddButton } from '@/app/(main)/websites/WebsiteAddButton';
import { EmptyPlaceholder } from '@/components/common/EmptyPlaceholder';
import { PageBody } from '@/components/common/PageBody';
import { PageHeader } from '@/components/common/PageHeader';
import {
  useConfig,
  useLoginQuery,
  useMessages,
  useNavigation,
  useUserWebsitesQuery,
} from '@/components/hooks';
import { Code } from '@/components/icons';
import { WebsiteSelect } from '@/components/input/WebsiteSelect';
import { getHostUrl, getSendUrl } from '@/lib/connections/sdks';
import { canAddWebsite, getWebsiteListState } from '@/lib/websites';
import { SdkAppsCard } from './SdkAppsCard';
import { SdkNodeCard } from './SdkNodeCard';
import { SdkSiteCard } from './SdkSiteCard';
import styles from './SdksPage.module.css';

/**
 * Conexões · SDKs (UMI-35, L12.2): o script do site, o `@umami/node` e o `POST /api/send` dos apps,
 * com o ID do site escolhido no cabeçalho. A escolha fica só no estado da página, não na URL.
 */
export function SdksPage() {
  const { t, labels, messages } = useMessages();
  const { cloudMode } = useConfig();
  const { user } = useLoginQuery();
  const { teamId } = useNavigation();
  // Os sites pessoais e os dos times do usuário, como no seletor (e no seletor do topo, o `Crumbs`):
  // quem só tem sites de time também vê os exemplos.
  const includeTeams = !teamId;
  const websites = useUserWebsitesQuery(
    { userId: user?.id, teamId },
    { includeTeams: includeTeams || undefined },
  );
  const [selectedId, setSelectedId] = useState<string>();

  if (cloudMode) {
    return null;
  }

  const state = getWebsiteListState(websites);
  const websiteId = selectedId ?? websites.data?.data?.[0]?.id;
  const allowAdd = canAddWebsite({ user, teamId });
  const hostUrl = getHostUrl(
    typeof window === 'undefined' ? '' : window.location.origin,
    process.env.basePath,
  );

  return (
    <PageBody
      error={websites.error}
      isLoading={state === 'loading'}
      onRetry={() => websites.refetch()}
    >
      <div className={styles.page}>
        <PageHeader
          title={t(labels.sdks)}
          description={t(messages.sdksDescription)}
          wrapDescription
        >
          {websiteId && (
            <div className={styles.websiteSelect}>
              <WebsiteSelect
                websiteId={websiteId}
                teamId={teamId}
                includeTeams={includeTeams}
                onChange={id => {
                  if (id) {
                    setSelectedId(String(id));
                  }
                }}
              />
            </div>
          )}
        </PageHeader>
        {websiteId ? (
          <>
            <SdkSiteCard websiteId={websiteId} />
            <SdkNodeCard websiteId={websiteId} hostUrl={hostUrl} />
            <SdkAppsCard websiteId={websiteId} sendUrl={getSendUrl(hostUrl)} />
          </>
        ) : (
          <div className={styles.empty}>
            <EmptyPlaceholder
              icon={<Code />}
              title={t(messages.addFirstWebsite)}
              description={t(messages.sdksNoWebsites)}
            >
              {allowAdd && <WebsiteAddButton teamId={teamId} />}
            </EmptyPlaceholder>
          </div>
        )}
      </div>
    </PageBody>
  );
}
