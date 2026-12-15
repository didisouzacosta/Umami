'use client';
import { Column, type ColumnProps, cn, Loading } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { ErrorState } from './ErrorState';
import styles from './PageBody.module.css';

export function PageBody({
  variant,
  error,
  isLoading,
  onRetry,
  className,
  children,
  ...props
}: {
  /** `form`: 768 px de conteúdo, para as telas que são um formulário só (L5.1). */
  variant?: 'form';
  error?: unknown;
  isLoading?: boolean;
  /** Refaz o que falhou (por exemplo, o `refetch` da consulta), para o botão "Tentar de novo". */
  onRetry?: () => void;
  children?: ReactNode;
} & ColumnProps) {
  if (error) {
    return <ErrorState fill="page" heading="h2" onRetry={onRetry} />;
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
