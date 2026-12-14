import { createContext, type ReactNode, useContext } from 'react';
import { ProgressBar } from '@/components/ds/ProgressBar';
import { useMessages } from '@/components/hooks/useMessages';
import styles from './RefreshCard.module.css';

const IDLE = { isCard: false, isRefreshing: false };
const REFRESHING = { isCard: false, isRefreshing: true };
const CARD = { isCard: true, isRefreshing: false };

const RefreshContext = createContext(IDLE);

function RefreshBar() {
  const { t, labels } = useMessages();

  return (
    <div className={styles.refresh}>
      <ProgressBar thin label={t(labels.updating)} />
    </div>
  );
}

/**
 * Marca um cartão (`position: relative`) como o lugar da barra de "atualizando": a do `LoadingPanel`
 * de dentro dele, ou a do que está em volta.
 */
export function RefreshCard({ children }: { children: ReactNode }) {
  const { isRefreshing } = useContext(RefreshContext);

  return (
    <RefreshContext.Provider value={CARD}>
      {isRefreshing && <RefreshBar />}
      {children}
    </RefreshContext.Provider>
  );
}

/** O conteúdo do `LoadingPanel`: dentro de um cartão a barra é dele; fora, dos cartões de dentro. */
export function RefreshContent({
  isRefreshing,
  children,
}: {
  isRefreshing: boolean;
  children: ReactNode;
}) {
  const { isCard } = useContext(RefreshContext);

  return (
    <RefreshContext.Provider value={isCard ? CARD : isRefreshing ? REFRESHING : IDLE}>
      {isCard && isRefreshing && <RefreshBar />}
      {children}
    </RefreshContext.Provider>
  );
}
