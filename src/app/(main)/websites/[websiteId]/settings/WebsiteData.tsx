import { Button } from '@umami/react-zen';
import { Panel } from '@/components/common/Panel';
import { ActionRow, ActionRows } from '@/components/ds/ActionRow';
import { Confirmation } from '@/components/ds/Confirmation';
import { Modal } from '@/components/ds/Modal';
import {
  useLoginQuery,
  useMessages,
  useModified,
  useNavigation,
  useUserTeamsQuery,
} from '@/components/hooks';
import { getTransferState } from '@/lib/website-transfer';
import { WebsiteDeleteForm } from './WebsiteDeleteForm';
import { WebsiteResetForm } from './WebsiteResetForm';
import { WebsiteTransferForm } from './WebsiteTransferForm';

// Zona de perigo (E3.5.1, L7.2): transferir, redefinir e excluir o site. Quem pode transferir é o
// `getTransferState`; redefinir e excluir aparecem para todos, e a API barra quem não pode (UMI-49).
export function WebsiteData({ websiteId, onSave }: { websiteId: string; onSave?: () => void }) {
  const { t, labels, messages } = useMessages();
  const { user } = useLoginQuery();
  const { touch } = useModified();
  const { router, pathname, teamId, renderUrl } = useNavigation();
  const { data: teams } = useUserTeamsQuery(user.id);
  const transferState = getTransferState({
    isAdmin: pathname.startsWith('/admin'),
    teamId,
    teams: teams?.data,
    userId: user.id,
  });

  const transferDescription = {
    enabled: messages.transferWebsite,
    'disabled-user': messages.transferWebsiteDisabledUser,
    'disabled-team': messages.transferWebsiteDisabledTeam,
  };

  const handleSave = () => {
    touch('websites');
    onSave?.();
    router.push(renderUrl(`/websites`));
  };

  const handleReset = async () => {
    onSave?.();
  };

  return (
    <Panel title={t(labels.dangerZone)}>
      <ActionRows>
        {transferState !== 'hidden' && (
          <ActionRow
            title={t(labels.transferWebsite)}
            description={t(
              // Enquanto as equipes carregam, o motivo ainda não é certo: fica a descrição de sempre.
              teams ? transferDescription[transferState] : messages.transferWebsite,
            )}
          >
            <Modal
              title={t(labels.transferWebsite)}
              size="P"
              trigger={
                <Button variant="outline" isDisabled={transferState !== 'enabled'}>
                  {t(labels.transfer)}
                </Button>
              }
            >
              {({ close }) => (
                <WebsiteTransferForm websiteId={websiteId} onSave={handleSave} onClose={close} />
              )}
            </Modal>
          </ActionRow>
        )}

        <ActionRow title={t(labels.resetWebsite)} description={t(messages.resetWebsiteWarning)}>
          <Confirmation
            isDanger
            title={t(labels.resetWebsiteQuestion)}
            trigger={<Button variant="danger">{t(labels.reset)}</Button>}
          >
            {({ close }) => (
              <WebsiteResetForm websiteId={websiteId} onSave={handleReset} onClose={close} />
            )}
          </Confirmation>
        </ActionRow>

        <ActionRow title={t(labels.deleteWebsite)} description={t(messages.deleteWebsiteWarning)}>
          <Confirmation
            isDanger
            title={t(labels.deleteWebsiteQuestion)}
            trigger={
              <Button data-test="button-delete" variant="danger">
                {t(labels.delete)}
              </Button>
            }
          >
            {({ close }) => (
              <WebsiteDeleteForm websiteId={websiteId} onSave={handleSave} onClose={close} />
            )}
          </Confirmation>
        </ActionRow>
      </ActionRows>
    </Panel>
  );
}
