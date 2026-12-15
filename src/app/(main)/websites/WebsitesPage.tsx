'use client';
import { EmptyPlaceholder } from '@/components/common/EmptyPlaceholder';
import { PageBody } from '@/components/common/PageBody';
import { PageHeader } from '@/components/common/PageHeader';
import {
  useLoginQuery,
  useMessages,
  useNavigation,
  useTeamMembersQuery,
  useUserWebsitesQuery,
} from '@/components/hooks';
import { ChartColumnBig } from '@/components/icons';
import {
  canAddWebsite,
  canEditWebsites,
  getWebsiteListState,
  showListAddButton,
} from '@/lib/websites';
import { WebsiteAddButton } from './WebsiteAddButton';
import { WebsitesDataTable } from './WebsitesDataTable';
import styles from './WebsitesPage.module.css';

export function WebsitesPage() {
  const { user } = useLoginQuery();
  const { teamId, query } = useNavigation();
  const { t, labels, messages } = useMessages();
  const { data: members } = useTeamMembersQuery(teamId);
  // A mesma consulta da tabela (mesma chave, um pedido só), para saber se a lista está vazia.
  const websites = useUserWebsitesQuery({ userId: user?.id, teamId });

  const permission = { user, teamId, members: members?.data };
  const showActions = canEditWebsites(permission);
  const allowAdd = canAddWebsite(permission);
  const state = getWebsiteListState({ ...websites, search: query?.search });

  return (
    <PageBody>
      <PageHeader title={t(labels.websites)} inlineActions>
        {allowAdd && showListAddButton(state) && <WebsiteAddButton teamId={teamId} />}
      </PageHeader>
      {state === 'empty' ? (
        <div className={styles.empty}>
          <EmptyPlaceholder
            icon={<ChartColumnBig />}
            title={t(messages.addFirstWebsite)}
            description={t(messages.addFirstWebsiteDescription)}
          >
            {allowAdd && <WebsiteAddButton teamId={teamId} />}
          </EmptyPlaceholder>
        </div>
      ) : (
        <WebsitesDataTable
          teamId={teamId}
          showActions={showActions}
          renderEmpty={() => <NoResults />}
        />
      )}
    </PageBody>
  );
}

// Busca sem resultado: só a mensagem, na caixa da lista.
function NoResults() {
  const { t, messages } = useMessages();

  return <div className={styles.noResults}>{t(messages.noResultsFound)}</div>;
}
