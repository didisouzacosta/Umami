'use client';
import { Icon } from '@umami/react-zen';
import { useState } from 'react';
import { Badge } from '@/components/common/Badge';
import { PageBody } from '@/components/common/PageBody';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ds/Alert';
import { useConfig, useMessages } from '@/components/hooks';
import { ExternalLink } from '@/components/icons';
import { McpConnectStep } from './McpConnectStep';
import { McpKeyStep } from './McpKeyStep';
import styles from './McpPage.module.css';
import { McpTools } from './McpTools';

const MCP_SITE = 'https://modelcontextprotocol.io';

/** A chave criada ou colada. Vive só no estado desta página: sair dela perde a chave. */
export interface McpKey {
  value: string;
  /** O nome dado ao gerar ("MCP · 17/12/2026"); sem nome quando a pessoa colou uma chave que já tinha. */
  name?: string;
}

export function McpPage() {
  const { t, labels, messages } = useMessages();
  const { cloudMode, mcpEnabled } = useConfig();
  const [mcpKey, setMcpKey] = useState<McpKey | null>(null);

  if (cloudMode) {
    return null;
  }

  const badge = mcpEnabled ? (
    <Badge variant="good">{t(labels.mcpOn)}</Badge>
  ) : (
    <Badge variant="gray">{t(labels.mcpOff)}</Badge>
  );

  const whatIsMcp = (
    <a className={styles.link} href={MCP_SITE} target="_blank" rel="noopener noreferrer">
      {t(labels.whatIsMcp)}
      <Icon size="xs">
        <ExternalLink />
      </Icon>
    </a>
  );

  return (
    <PageBody>
      <div className={styles.page}>
        <div className={styles.header}>
          {/*
           * O selo e o "O que é MCP?" (não desenhado): numa linha acima do título no celular e, a partir de
           * 768, à direita do título (L12.1). A descrição fica só com o texto do layout.
           */}
          <div className={styles.phoneRow}>
            {badge}
            {whatIsMcp}
          </div>
          <PageHeader
            title={t(labels.mcp)}
            inlineActions
            wrapDescription
            description={<span className={styles.description}>{t(messages.mcpDescription)}</span>}
          >
            <span className={styles.aside}>
              {whatIsMcp}
              {badge}
            </span>
          </PageHeader>
        </div>
        {mcpEnabled ? (
          <>
            <McpKeyStep mcpKey={mcpKey} onKey={setMcpKey} />
            <McpConnectStep apiKey={mcpKey?.value} />
            <McpTools />
          </>
        ) : (
          <Alert
            variant="warning"
            title={t(messages.mcpOffTitle)}
            description={t(messages.mcpOffDescription)}
          />
        )}
      </div>
    </PageBody>
  );
}
