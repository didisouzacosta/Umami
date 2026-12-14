import { Button, Icon, Menu, MenuTrigger } from '@umami/react-zen';
import {
  Children,
  cloneElement,
  isValidElement,
  type Key,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Ellipsis } from '@/components/icons';

export function MenuButton({
  children,
  onAction,
  isDisabled,
}: {
  children: ReactNode;
  onAction?: (action: string) => void;
  isDisabled?: boolean;
}) {
  const handleAction = (key: Key) => {
    onAction?.(key.toString());
  };

  return (
    <MenuTrigger>
      <Button variant="quiet" isDisabled={isDisabled}>
        <Icon>
          <Ellipsis />
        </Icon>
      </Button>
      <Menu aria-label="menu">
        {Children.map(children, child => {
          if (!isValidElement(child)) {
            return child;
          }

          const menuChild = child as ReactElement<{ onAction?: (key: Key) => void }>;

          return cloneElement(menuChild, {
            onAction: (key: Key) => {
              menuChild.props.onAction?.(key);
              handleAction(key);
            },
          });
        })}
      </Menu>
    </MenuTrigger>
  );
}
