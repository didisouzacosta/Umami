import Link from '@/components/common/Link';
import { useActiveUsersQuery, useLocale, useMessages } from '@/components/hooks';
import styles from './ActiveUsers.module.css';

/** A cápsula "N online". Com `href`, é um link. */
export function OnlineIndicator({ count, href }: { count: number; href?: string }) {
  const { t, labels } = useMessages();
  const { locale } = useLocale();
  const content = (
    <>
      <span className={styles.dot} aria-hidden />
      {count} {t(labels.online).toLocaleLowerCase(locale)}
    </>
  );

  return href ? (
    <Link href={href} className={`${styles.online} ${styles.link}`}>
      {content}
    </Link>
  ) : (
    <span className={styles.online}>{content}</span>
  );
}

export function ActiveUsers({
  websiteId,
  value,
  refetchInterval = 60000,
  allowLink = true,
}: {
  websiteId: string;
  value?: number;
  refetchInterval?: number;
  allowLink?: boolean;
}) {
  const { data } = useActiveUsersQuery(websiteId, { refetchInterval });
  const count = (websiteId ? data?.visitors : value) || 0;

  if (count === 0) {
    return null;
  }

  return (
    <OnlineIndicator
      count={count}
      href={allowLink ? `/websites/${websiteId}/realtime` : undefined}
    />
  );
}
