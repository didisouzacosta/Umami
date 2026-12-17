import { Button, Icon } from '@umami/react-zen';
import { Panel } from '@/components/common/Panel';
import { useMessages } from '@/components/hooks';
import { Download, ExternalLink } from '@/components/icons';
import { connectionsApiMessages } from '@/components/messages';
import styles from './ApiPage.module.css';

// Publicado no npm (conferido com `npm view @umami/api-client version` em 2026-12-17: 0.81.0).
const API_CLIENT_URL = 'https://www.npmjs.com/package/@umami/api-client';
const OFFICIAL_DOCS_URL = 'https://umami.is/docs/api';

function ExternalButton({ href, children }: { href: string; children: string }) {
  return (
    <Button
      variant="quiet"
      nativeButton={false}
      render={
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
          <Icon size="sm">
            <ExternalLink />
          </Icon>
        </a>
      }
    />
  );
}

export function ApiResources() {
  const { t } = useMessages();

  return (
    <Panel
      title={t(connectionsApiMessages.resourcesTitle)}
      description={t(connectionsApiMessages.resourcesDescription)}
    >
      <div className={styles.resources}>
        {/* Gerado no build (build:openapi) e servido como arquivo estático, atrás do Access. */}
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <a href={`${process.env.basePath || ''}/openapi.json`} download>
              <Icon>
                <Download />
              </Icon>
              {t(connectionsApiMessages.downloadOpenApi)}
            </a>
          }
        />
        <ExternalButton href={API_CLIENT_URL}>@umami/api-client</ExternalButton>
        <ExternalButton href={OFFICIAL_DOCS_URL}>
          {t(connectionsApiMessages.officialDocs)}
        </ExternalButton>
      </div>
    </Panel>
  );
}
