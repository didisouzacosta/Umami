import { FormField, ListItem, Loading, Select, Text } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import {
  useLoginQuery,
  useMessages,
  useUpdateQuery,
  useUserTeamsQuery,
  useWebsite,
} from '@/components/hooks';
import { getTransferTarget, getTransferTeams, type TransferTeam } from '@/lib/website-transfer';

export function WebsiteTransferForm({
  websiteId,
  onSave,
  onClose,
}: {
  websiteId: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { user } = useLoginQuery();
  const website = useWebsite();
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { mutateAsync, error } = useUpdateQuery(`/websites/${websiteId}/transfer`);
  const { data: teams, isLoading } = useUserTeamsQuery(user.id);
  const isTeamWebsite = getTransferTarget(website) === 'user';

  const items = getTransferTeams<TransferTeam & { name: string }>({
    teams: teams?.data,
    userId: user.id,
  });

  const handleSubmit = async (data: { teamId?: string }) => {
    await mutateAsync(
      {
        userId: website.teamId ? user.id : undefined,
        teamId: website.userId ? data.teamId : undefined,
      },
      {
        onSuccess: async () => {
          onSave?.();
          onClose?.();
        },
      },
    );
  };

  if (isLoading) {
    return <Loading icon="dots" placement="center" />;
  }

  return (
    <ModalForm
      onSubmit={handleSubmit}
      error={getErrorMessage(error)}
      onClose={onClose}
      submitLabel={t(labels.transfer)}
      isSubmitDisabled={form => !isTeamWebsite && !form.watch('teamId')}
      defaultValues={{ teamId: '' }}
    >
      <Text color="muted">
        {isTeamWebsite
          ? t(messages.transferTeamWebsiteToUser)
          : t(messages.transferWebsiteToTeam, { name: website?.name })}
      </Text>
      <FormField name="teamId" label={isTeamWebsite ? undefined : t(labels.team)}>
        {!isTeamWebsite && (
          <Select>
            {items.map(({ id, name }) => {
              return (
                <ListItem key={`${id}`} id={`${id}`}>
                  {name}
                </ListItem>
              );
            })}
          </Select>
        )}
      </FormField>
    </ModalForm>
  );
}
