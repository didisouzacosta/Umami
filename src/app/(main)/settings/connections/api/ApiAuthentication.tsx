import { Icon } from '@umami/react-zen';
import { CopyButton } from '@/components/common/CopyButton';
import { LinkButton } from '@/components/common/LinkButton';
import { Panel } from '@/components/common/Panel';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { useMessages, useNavigation } from '@/components/hooks';
import { KeyRound } from '@/components/icons';
import { connectionsApiMessages } from '@/components/messages';
import { getAuthHeaderExample, getBlockedRoutes } from '@/lib/connections/api';
import styles from './ApiPage.module.css';

export function ApiAuthentication() {
  const { t, labels } = useMessages();
  const { renderUrl } = useNavigation();
  const header = getAuthHeaderExample();

  return (
    <Panel
      title={t(connectionsApiMessages.authTitle)}
      description={t(connectionsApiMessages.authDescription)}
    >
      <CodeBlock
        caption="HTTP"
        code={header}
        action={<CopyButton value={header} label={t(labels.copy)} size="icon-xs" tone="success" />}
      />
      <div>
        <LinkButton variant="outline" href={renderUrl('/settings/api-keys')}>
          <Icon>
            <KeyRound />
          </Icon>
          {t(connectionsApiMessages.createKey)}
        </LinkButton>
      </div>
      {/* UMI-30, decisão 4: o /api continua atrás do Cloudflare Access. */}
      <p className={styles.text}>
        {t(connectionsApiMessages.accessNoteLead)}{' '}
        {t.rich(connectionsApiMessages.accessNoteDescription, {
          code: chunks => <code className={styles.inlineCode}>{chunks}</code>,
        })}
      </p>
      <div className={styles.group}>
        <h3 className={styles.subheading}>{t(connectionsApiMessages.blockedTitle)}</h3>
        <p className={styles.text}>{t(connectionsApiMessages.blockedDescription)}</p>
        <ul className={styles.tags}>
          {getBlockedRoutes().map(path => (
            <li key={path} className={styles.tag}>
              {path}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
