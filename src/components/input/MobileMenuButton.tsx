import {
  Button,
  type DialogRenderProps,
  DialogTrigger,
  Icon,
  Sheet,
  SheetClose,
  type SheetProps,
  SheetTitle,
} from '@umami/react-zen';
import { type ReactNode, useState } from 'react';
import { ModalCloseButton } from '@/components/ds/Modal';
import { useMessages } from '@/components/hooks/useMessages';
import { Menu } from '@/components/icons';

export interface MobileMenuButtonProps
  extends Omit<SheetProps, 'children' | 'side' | 'size' | 'showCloseButton'> {
  children?: ReactNode | ((props: DialogRenderProps) => ReactNode);
}

/** Gaveta que abre pela esquerda; o visual está em `src/app/menus.css`. */
export function MobileMenuButton({
  children,
  isOpen: controlledOpen,
  onOpenChange,
  ...props
}: MobileMenuButtonProps) {
  const { t, labels } = useMessages();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = controlledOpen ?? uncontrolledOpen;
  const handleOpenChange = (open: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(open);
    }
    onOpenChange?.(open);
  };

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Button aria-label={t(labels.menu)}>
        <Icon>
          <Menu />
        </Icon>
      </Button>
      <Sheet
        {...props}
        side="left"
        size="min(calc(var(--spacing) * 72), 85dvw)"
        showCloseButton={false}
      >
        <div data-slot="sheet-header">
          <SheetTitle render={<h2 />}>{t(labels.menu)}</SheetTitle>
          <SheetClose render={<ModalCloseButton />} />
        </div>
        <div data-slot="sheet-body">
          {typeof children === 'function'
            ? children({ close: () => handleOpenChange(false) })
            : children}
        </div>
      </Sheet>
    </DialogTrigger>
  );
}
