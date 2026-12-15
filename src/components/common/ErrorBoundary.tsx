import type { ErrorInfo, ReactNode } from 'react';
import { ErrorBoundary as Boundary, type FallbackProps } from 'react-error-boundary';
import { ErrorState } from './ErrorState';

const logError = (error: unknown, info: ErrorInfo) => {
  // eslint-disable-next-line no-console
  console.error(error instanceof Error ? error : new Error(String(error)), info.componentStack);
};

// A mensagem e a pilha ficam só no console (logError): a tela nunca mostra detalhe interno.
const fallbackRender = ({ resetErrorBoundary }: FallbackProps) => (
  <ErrorState fill="screen" onRetry={resetErrorBoundary} />
);

export function ErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <Boundary fallbackRender={fallbackRender} onError={logError}>
      {children}
    </Boundary>
  );
}
