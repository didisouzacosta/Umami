import { Button, Column } from '@umami/react-zen';
import { ActionForm } from '@/components/common/ActionForm';
import { Panel } from '@/components/common/Panel';
import { Confirmation } from '@/components/ds/Confirmation';
import { Modal } from '@/components/ds/Modal';
import {
  useLoginQuery,
  useMessages,
  useModified,
  useNavigation,
  useUserTeamsQuery,
} from '@/components/hooks';
import { ROLES } from '@/lib/constants';
import { WebsiteDeleteForm } from './WebsiteDeleteForm';
import { WebsiteResetForm } from './WebsiteResetForm';
import { WebsiteTransferForm } from './WebsiteTransferForm';

export function WebsiteData({ websiteId, onSave }: { websiteId: string; onSave?: () => void }) {
  const { t, labels, messages } = useMessages();
  const { user } = useLoginQuery();
  const { touch } = useModified();
  const { router, pathname, teamId, renderUrl } = useNavigation();
  const { data: teams } = useUserTeamsQuery(user.id);
  const isAdmin = pathname.startsWith('/admin');

  const canTransferWebsite =
    (
      (!teamId &&
        teams?.data?.filter(({ members }) =>
          members.find(
            ({ role, userId }) =>
              [ROLES.teamOwner, ROLES.teamManager].includes(role) && userId === user.id,
          ),
        )) ||
      []
    ).length > 0 ||
    (teamId &&
      !!teams?.data
        ?.find(({ id }) => id === teamId)
        ?.members.find(({ role, userId }) => role === ROLES.teamOwner && userId === user.id));

  const handleSave = () => {
    touch('websites');
    onSave?.();
    router.push(renderUrl(`/websites`));
  };

  const handleReset = async () => {
    onSave?.();
  };

  return (
    <Panel>
      <Column gap="6">
        {!isAdmin && (
          <ActionForm label={t(labels.transferWebsite)} description={t(messages.transferWebsite)}>
            <Modal
              title={t(labels.transferWebsite)}
              size="P"
              trigger={<Button isDisabled={!canTransferWebsite}>{t(labels.transfer)}</Button>}
            >
              {({ close }) => (
                <WebsiteTransferForm websiteId={websiteId} onSave={handleSave} onClose={close} />
              )}
            </Modal>
          </ActionForm>
        )}

        <ActionForm label={t(labels.resetWebsite)} description={t(messages.resetWebsiteWarning)}>
          <Confirmation
            isDanger
            title={t(labels.resetWebsite)}
            trigger={<Button>{t(labels.reset)}</Button>}
          >
            {({ close }) => (
              <WebsiteResetForm websiteId={websiteId} onSave={handleReset} onClose={close} />
            )}
          </Confirmation>
        </ActionForm>

        <ActionForm label={t(labels.deleteWebsite)} description={t(messages.deleteWebsiteWarning)}>
          <Confirmation
            isDanger
            title={t(labels.deleteWebsite)}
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
        </ActionForm>
      </Column>
    </Panel>
  );
}
