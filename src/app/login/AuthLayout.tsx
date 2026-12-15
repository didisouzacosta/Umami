import { type PropsWithChildren, type ReactNode, useEffect, useRef } from 'react';
import { AuthPanel } from '@/components/ds/AuthPanel';
import Logo from '@/components/svg/Logo';
import styles from './AuthLayout.module.css';

/**
 * Moldura das telas de autenticação (L6): login, link mágico e 2FA. A partir de 1024 px, o painel
 * animado à esquerda e o conteúdo de 360 px à direita; abaixo disso, a marca acima de um cartão.
 */
export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <div className={styles.page}>
      <AuthPanel className={styles.panel} />
      <main className={styles.main}>
        {/* A marca não passa por tradução. */}
        <div className={styles.brand}>
          <Logo className={styles.logo} aria-hidden="true" />
          umami
        </div>
        <div className={styles.card}>{children}</div>
      </main>
    </div>
  );
}

/** Blocos do cartão, com 24 px entre eles. */
export function AuthStack({ children }: PropsWithChildren) {
  return <div className={styles.stack}>{children}</div>;
}

/** Nota abaixo do cabeçalho, como a validade do link. */
export function AuthNote({ children }: PropsWithChildren) {
  return <p className={styles.note}>{children}</p>;
}

/** Botões empilhados, com 8 px entre eles. */
export function AuthActions({ children }: PropsWithChildren) {
  return <div className={styles.actions}>{children}</div>;
}

export interface AuthHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Ícone de 20 px, no círculo de 40. */
  icon?: ReactNode;
  /** Leva o foco ao título ao aparecer, para o leitor de tela anunciar a troca de tela. */
  focusOnMount?: boolean;
}

export function AuthHeader({ title, description, icon, focusOnMount }: AuthHeaderProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusOnMount) {
      titleRef.current?.focus();
    }
  }, [focusOnMount]);

  return (
    <header className={styles.header}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <h1 ref={titleRef} className={styles.title} tabIndex={-1}>
        {title}
      </h1>
      {description && <p className={styles.description}>{description}</p>}
    </header>
  );
}
