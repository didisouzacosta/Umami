import { Badge as ZenBadge } from '@umami/react-zen';
import type { ReactNode } from 'react';

// Nomes usados nas telas → tons do selo da L1 (src/app/controls.css).
const VARIANTS = {
  good: 'success',
  warning: 'warning',
  danger: 'error',
  gray: 'default',
} as const;

export interface BadgeProps {
  variant: keyof typeof VARIANTS;
  children: ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  return <ZenBadge variant={VARIANTS[variant]}>{children}</ZenBadge>;
}
