import { Column, type ColumnProps, Loading } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { Empty } from '@/components/common/Empty';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { RefreshContent } from '@/components/common/RefreshCard';
import { useMessages } from '@/components/hooks';
import { getLoadingState } from '@/lib/loading-state';

export interface LoadingPanelProps extends ColumnProps {
  data?: any;
  error?: unknown;
  isEmpty?: boolean;
  isLoading?: boolean;
  /** Com dados na tela, mantém o conteúdo e mostra a barra de "atualizando" no cartão. */
  isFetching?: boolean;
  loadingIcon?: 'dots' | 'spinner';
  loadingPlacement?: 'center' | 'absolute' | 'inline';
  /** A forma do conteúdo, no lugar dos pontos. */
  skeleton?: ReactNode;
  /** Mostra "Tentar de novo" no erro. */
  onRetry?: () => void;
  renderEmpty?: () => ReactNode;
  children: ReactNode;
}

export function LoadingPanel({
  data,
  error,
  isEmpty,
  isLoading,
  isFetching,
  loadingIcon = 'dots',
  loadingPlacement = 'absolute',
  skeleton,
  onRetry,
  renderEmpty = () => <Empty />,
  children,
  ...props
}: LoadingPanelProps): ReactNode {
  const { t, labels } = useMessages();
  const state = getLoadingState({ data, error, isEmpty, isLoading, isFetching });

  if (state === 'loading') {
    return (
      <Column position="relative" height="100%" width="100%" {...props}>
        {skeleton ? (
          <div role="status" aria-label={t(labels.loading)}>
            {skeleton}
          </div>
        ) : (
          <Loading icon={loadingIcon} placement={loadingPlacement} />
        )}
      </Column>
    );
  }

  if (state === 'error') {
    return <ErrorMessage onRetry={onRetry} />;
  }

  if (state === 'empty') {
    return renderEmpty();
  }

  return <RefreshContent isRefreshing={state === 'refreshing'}>{children}</RefreshContent>;
}
