import { Button, Icon } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { useConfig, useMessages } from '@/components/hooks';
import { ExternalLink } from '@/components/icons';
import { getShareDisplayUrl, getShareUrl } from '@/lib/share-url';
import styles from './SharedSharesTable.module.css';

export interface ShareRow {
  id: string;
  name: string;
  slug: string;
}

/**
 * A lista de links (L7.3): linhas a partir de 768 px e um cartão por link abaixo disso, no mesmo
 * HTML. Abrir e copiar são da lista; editar e excluir vêm de quem a usa (`renderActions`).
 */
export function SharedSharesTable({
  data = [],
  renderActions,
}: {
  data?: ShareRow[];
  renderActions: (row: ShareRow) => ReactNode;
}) {
  const { t, labels } = useMessages();
  const { cloudMode } = useConfig();

  const getUrl = (slug: string) =>
    getShareUrl(slug, {
      cloudMode,
      cloudUrl: process.env.cloudUrl,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      basePath: process.env.basePath,
    });

  return (
    <div className={styles.table}>
      <div className={styles.header}>
        <span>{t(labels.name)}</span>
        <span>{t(labels.shareUrl)}</span>
      </div>
      {data.map(row => {
        const url = getUrl(row.slug);

        return (
          <div key={row.id} className={styles.row} data-test="share-row">
            <span className={styles.name} title={row.name}>
              {row.name}
            </span>
            <span className={styles.url} title={url}>
              {getShareDisplayUrl(url)}
            </span>
            <div className={styles.links}>
              <Button
                variant="quiet"
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={t(labels.openLink)}
              >
                <Icon size="sm">
                  <ExternalLink />
                </Icon>
              </Button>
              <CopyButton value={url} label={t(labels.copyLink)} />
            </div>
            <div className={styles.actions}>{renderActions(row)}</div>
          </div>
        );
      })}
    </div>
  );
}

/** Sem links: a área subtle com a mensagem (L7.2, "Compartilhar"). */
export function SharesEmpty({ children }: { children: ReactNode }) {
  return <div className={styles.empty}>{children}</div>;
}
