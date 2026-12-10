import { Button, Dialog, DialogTrigger, Icon, Modal, Text } from '@umami/react-zen';
import { ConfirmationForm } from '@/components/common/ConfirmationForm';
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
    <DialogTrigger>
      <Button>
        <Icon>
          <LogOut />
        </Icon>
        <Text>{t(labels.signOutEverywhere)}</Text>
      </Button>
      <Modal>
        <Dialog title={t(labels.signOutEverywhere)} style={{ width: 400 }}>
          {({ close }) => (
            <ConfirmationForm
              message={t(messages.signOutEverywhereConfirm)}
              buttonLabel={t(labels.signOutEverywhere)}
              buttonVariant="danger"
              isLoading={isPending}
              error={error}
              onConfirm={handleConfirm}
              onClose={close}
            />
          )}
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}
