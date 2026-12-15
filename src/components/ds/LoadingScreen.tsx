'use client';
import { useMessages } from '@/components/hooks/useMessages';
import Logo from '@/components/svg/Logo';
import styles from './LoadingScreen.module.css';

/**
 * Tela de carregamento (L6.3 · Carregando): a marca e o spinner no centro, em qualquer largura.
 * Serve às telas de transição: a raiz, o logout, o SSO, o login enquanto confere a sessão e o app
 * enquanto carrega o usuário. Aparece na hora, sem atraso.
 */
export function LoadingScreen() {
  const { t, labels } = useMessages();

  return (
    <div className={styles.screen} role="status" aria-label={t(labels.loading)}>
      {/* A marca não passa por tradução. */}
      <div className={styles.brand}>
        <Logo className={styles.logo} aria-hidden="true" />
        umami
      </div>
      {/* `animate-spin`: a exceção do tema mantém o giro com prefers-reduced-motion. */}
      <svg className={`${styles.spinner} animate-spin`} viewBox="0 0 20 20" aria-hidden="true">
        <circle
          className={styles.arc}
          cx="10"
          cy="10"
          r="9"
          pathLength="100"
          transform="rotate(-90 10 10)"
        />
      </svg>
    </div>
  );
}
