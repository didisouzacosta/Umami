'use client';
import { Icon } from '@umami/react-zen';
import { LinkButton } from '@/components/common/LinkButton';
import { useMessages } from '@/components/hooks';
import { House } from '@/components/icons';
import { Logo } from '@/components/svg';
import styles from './not-found.module.css';

// Fora do shell e sem dados do usuário: vale para qualquer URL que não existe.
export default function NotFound() {
  const { t, labels } = useMessages();

  return (
    <main className={styles.page}>
      <span className={styles.brand}>
        <Icon size="lg">
          <Logo />
        </Icon>
        umami
      </span>
      <div className={styles.text}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>{t(labels.pageNotFound)}</h1>
      </div>
      <LinkButton href="/" variant="primary">
        <Icon>
          <House />
        </Icon>
        {t(labels.goHome)}
      </LinkButton>
    </main>
  );
}
