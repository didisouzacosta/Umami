import { Button, Icon, Menu, MenuItem, MenuTrigger, Popover, Text } from '@umami/react-zen';
import { type ReactNode, useState } from 'react';
import { Confirmation, ConfirmationForm } from '@/components/ds/Confirmation';
import { useMessages } from '@/components/hooks';
import { useDeleteQuery } from '@/components/hooks/queries/useDeleteQuery';
import { Edit, MoreHorizontal, Trash } from '@/components/icons';
import type { ModalSize } from '@/lib/modal';
import { DialogButton } from './DialogButton';

export function SavedDefinitionEditButton({
  id,
  websiteId,
  name,
  type,
  title,
  size,
  children,
  onDelete,
}: {
  id: string;
  websiteId: string;
  name: string;
  type: string;
  title?: ReactNode;
  size?: ModalSize;
  onDelete?: () => void;
  children: ({ close }: { close: () => void }) => ReactNode;
}) {
  const { t, labels, messages } = useMessages();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const { mutateAsync, isPending, error, touch } = useDeleteQuery(
    `/websites/${websiteId}/${type}s/${id}`,
  );

  const handleAction = (id: any) => {
    if (id === 'edit') {
      setShowEdit(true);
    } else if (id === 'delete') {
      setShowDelete(true);
    }
  };

  const handleClose = () => {
    setShowEdit(false);
    setShowDelete(false);
  };

  const handleDelete = async () => {
    await mutateAsync(null, {
      onSuccess: async () => {
        touch(`websites:${type}s`);
        setShowDelete(false);
        onDelete?.();
      },
    });
  };

  return (
    <>
      <MenuTrigger>
        <Button size="icon" variant="quiet">
          <Icon>
            <MoreHorizontal />
          </Icon>
        </Button>
        <Popover side="bottom">
          <Menu>
            <MenuItem id="edit" onAction={handleAction}>
              <Icon>
                <Edit />
              </Icon>
              <Text>{t(labels.edit)}</Text>
            </MenuItem>
            <MenuItem id="delete" data-variant="danger" onAction={handleAction}>
              <Icon>
                <Trash />
              </Icon>
              <Text>{t(labels.delete)}</Text>
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
      <DialogButton
        isOpen={showEdit}
        onOpenChange={open => !open && handleClose()}
        title={title}
        size={size}
      >
        {children}
      </DialogButton>
      <Confirmation
        isDanger
        title={t(labels.delete)}
        isOpen={showDelete}
        onOpenChange={open => !open && handleClose()}
      >
        <ConfirmationForm
          message={t(messages.confirmDelete, { target: name })}
          isLoading={isPending}
          error={error}
          onConfirm={handleDelete}
          onClose={handleClose}
          buttonLabel={t(labels.delete)}
          loadingLabel={t(labels.deleting)}
        />
      </Confirmation>
    </>
  );
}
