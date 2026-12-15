'use client';
import { Column, type ColumnProps, cn, Loading } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { ErrorState } from './ErrorState';
import styles from './PageBody.module.css';

export function PageBody({
  variant,
  error,
  isLoading,
  className,
  children,
  ...props
}: {
  /** `form`: 768 px de conteúdo, para as telas que são um formulário só (L5.1). */
  variant?: 'form';
  error?: unknown;
  isLoading?: boolean;
  children?: ReactNode;
} & ColumnProps) {
  // Sem botão: o PageBody não sabe como tentar de novo.
  if (error) {
    return <ErrorState fill="page" heading="h2" />;
  }

  if (isLoading) {
    return <Loading placement="absolute" />;
  }

  return (
    <Column {...props} className={cn(styles.body, variant === 'form' && styles.form, className)}>
      {children}
    </Column>
  );
}
