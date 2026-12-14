import { Button, Icon, Text } from '@umami/react-zen';
import { Confirmation, ConfirmationForm } from '@/components/ds/Confirmation';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { LogOut } from '@/components/icons';

export function SignOutEverywhereButton() {
  const { t, labels, messages } = useMessages();
  const { mutateAsync, error, isPending } = useUpdateQuery('/me/sessions/revoke');

  // A sessão atual também cai: o /logout apaga o token local e leva ao /login.
  const handleConfirm = async () => {
    await mutateAsync(
      {},
      { onSuccess: () => window.location.assign(`${process.env.basePath || ''}/logout`) },
    );
  };

  return (
    <Confirmation
      isDanger
      title={t(labels.signOutEverywhere)}
      trigger={
        <Button>
          <Icon>
            <LogOut />
          </Icon>
          <Text>{t(labels.signOutEverywhere)}</Text>
        </Button>
      }
    >
      {({ close }) => (
        <ConfirmationForm
          message={t(messages.signOutEverywhereConfirm)}
          buttonLabel={t(labels.signOutEverywhere)}
          isLoading={isPending}
          error={error}
          onConfirm={handleConfirm}
          onClose={close}
        />
      )}
    </Confirmation>
  );
}
