import { Icon } from '@umami/react-zen';
import type { ReactNode } from 'react';
import { DateDistance } from '@/components/common/DateDistance';
import { LinkButton } from '@/components/common/LinkButton';
import { SiteIcon } from '@/components/ds/SiteIcon';
import { useMessages, useNavigation } from '@/components/hooks';
import { Pencil } from '@/components/icons';
import { decodePunycodeDomain } from '@/lib/format';
import { getWebsiteCreatedText, getWebsiteVisitorsText } from '@/lib/website-card';
import styles from './WebsiteCard.module.css';
import { WebsiteSparkline } from './WebsiteSparkline';

export interface WebsiteCardProps {
  website: { id: string; name: string; domain?: string; createdAt: string };
  chart?: { values?: number[]; total?: number };
  isChartLoading?: boolean;
  showActions?: boolean;
  renderLink?: (row: any) => ReactNode;
}

// Cartão de site da lista em cartões (E3.1.2), conforme a L7.1: o mesmo nome, link, domínio, editar,
// gráfico e data da linha da tabela (`WebsitesTable`).
export function WebsiteCard({
  website,
  chart,
  isChartLoading,
  showActions,
  renderLink,
}: WebsiteCardProps) {
  const { t, labels } = useMessages();
  const { renderUrl } = useNavigation();
  const domain = decodePunycodeDomain(website.domain) ?? undefined;

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <SiteIcon name={website.name} domain={website.domain} size="large" />
        <div className={styles.identity}>
          <span className={styles.name} title={website.name}>
            {renderLink ? renderLink(website) : website.name}
          </span>
          <span className={styles.domain} title={domain}>
            {domain}
          </span>
        </div>
        {showActions && (
          <span className={styles.edit}>
            <LinkButton
              href={renderUrl(`/websites/${website.id}/settings`)}
              variant="quiet"
              aria-label={t(labels.edit)}
              data-test="link-button-edit"
            >
              <Icon>
                <Pencil />
              </Icon>
            </LinkButton>
          </span>
        )}
      </div>
      <div className={styles.stats}>
        <div className={styles.numbers}>
          {isChartLoading ? (
            <span className={styles.pending} />
          ) : (
            <span className={styles.visitors}>{getWebsiteVisitorsText(t, chart?.total)}</span>
          )}
          <span className={styles.created}>
            <DateDistance
              date={new Date(website.createdAt)}
              format={distance => getWebsiteCreatedText(t, distance)}
            />
          </span>
        </div>
        <div className={styles.chart}>
          <WebsiteSparkline
            values={chart?.values}
            total={chart?.total}
            isLoading={isChartLoading}
          />
        </div>
      </div>
    </article>
  );
}
