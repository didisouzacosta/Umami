import {
  AlertDescription,
  AlertTitle,
  Alert as ZenAlert,
  type AlertProps as ZenAlertProps,
} from '@umami/react-zen';
import type { ReactNode } from 'react';

export interface AlertProps extends Omit<ZenAlertProps, 'variant' | 'title' | 'children'> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title: ReactNode;
  description?: ReactNode;
  /** Botões `sm`: o principal em outline e o outro em quiet. */
  actions?: ReactNode;
}

/** O visual e o ícone de cada variante estão em `src/app/feedback.css`. */
export function Alert({ variant = 'info', title, description, actions, ...props }: AlertProps) {
  return (
    <ZenAlert {...props} data-variant={variant}>
      <AlertTitle>{title}</AlertTitle>
      {description && <AlertDescription>{description}</AlertDescription>}
      {actions && <div data-slot="alert-actions">{actions}</div>}
    </ZenAlert>
  );
}
