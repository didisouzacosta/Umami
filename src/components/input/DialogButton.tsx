import { Button, type ButtonProps } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { IconLabel } from '@/components/common/IconLabel';
import { Modal, type ModalProps } from '@/components/ds/Modal';

export interface DialogButtonProps
  extends Omit<ButtonProps, 'children' | 'title' | 'size'>,
    Pick<
      ModalProps,
      'size' | 'isOpen' | 'onOpenChange' | 'fillPhone' | 'headerAction' | 'children'
    > {
  icon?: ReactNode;
  label?: ReactNode;
  title?: ReactNode;
  dialogClassName?: string;
}

/** Botão que abre um modal. Com `isOpen`, só o modal: quem usa controla. */
export function DialogButton({
  icon,
  label,
  title,
  size,
  dialogClassName,
  isOpen,
  onOpenChange,
  fillPhone,
  headerAction,
  children,
  ...props
}: DialogButtonProps) {
  return (
    <Modal
      title={title ?? label}
      size={size}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      fillPhone={fillPhone}
      headerAction={headerAction}
      bodyClassName={dialogClassName}
      trigger={
        isOpen === undefined ? (
          <Button {...props}>
            <IconLabel icon={icon} label={label} />
          </Button>
        ) : undefined
      }
    >
      {children}
    </Modal>
  );
}
