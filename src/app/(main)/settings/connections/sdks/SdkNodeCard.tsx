import { Button, Icon } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { ExternalLink } from '@/components/icons';
import { getNodeExample, NODE_DOCS_URL, NODE_INSTALL, SDK_NAMES } from '@/lib/connections/sdks';
import { SdkCard } from './SdkCard';
import { SdkCodeBlock } from './SdkCodeBlock';
import styles from './SdksPage.module.css';

/** Cartão "Node.js": instalação e exemplo do `@umami/node`, com o link da documentação. */
export function SdkNodeCard({ websiteId, hostUrl }: { websiteId: string; hostUrl: string }) {
  const { t, labels, messages } = useMessages();

  return (
    <SdkCard
      title={SDK_NAMES.node}
      description={t(messages.sdkNodeDescription)}
      badge={SDK_NAMES.npm}
    >
      <SdkCodeBlock caption={t(labels.terminal)} code={NODE_INSTALL} />
      <SdkCodeBlock caption={SDK_NAMES.javascript} code={getNodeExample({ websiteId, hostUrl })} />
      <Button
        variant="quiet"
        className={styles.docsLink}
        nativeButton={false}
        // É um link de verdade (abre o npm): o leitor de tela anuncia "link", não "botão".
        role="link"
        render={<a href={NODE_DOCS_URL} target="_blank" rel="noopener noreferrer" />}
      >
        {t(messages.sdkNodeDocs, { name: '@umami/node' })}
        <Icon size="sm">
          <ExternalLink />
        </Icon>
      </Button>
    </SdkCard>
  );
}
