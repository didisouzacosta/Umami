import { Icon, ListItem, Select, Tab, TabList, TabPanel, Tabs } from '@umami/react-zen';
import { useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { LinkButton } from '@/components/common/LinkButton';
import { Panel } from '@/components/common/Panel';
import { Alert } from '@/components/ds/Alert';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { ConnectionStep } from '@/components/ds/ConnectionStep';
import { CopyableValue } from '@/components/ds/CopyableValue';
import { useMessages } from '@/components/hooks';
import { ExternalLink } from '@/components/icons';
import {
  getClaudeCodeCommand,
  getCursorInstallLink,
  getMcpJsonConfig,
  getMcpServerUrl,
  getVsCodeInstallLink,
} from '@/lib/connections/mcp';
import styles from './McpPage.module.css';

const CLAUDE_CONNECTORS = 'https://claude.ai/settings/connectors';

type ClientId = 'claude' | 'claude-code' | 'cursor' | 'vs-code' | 'other';

/** Passo 2: as abas de cada cliente, com a URL e a chave já preenchidas. Sem chave, só o aviso. */
export function McpConnectStep({ apiKey }: { apiKey?: string }) {
  const { t, messages } = useMessages();

  return (
    <Panel>
      <ConnectionStep
        number={2}
        title={t(messages.mcpConnectStepTitle)}
        description={t(messages.mcpConnectStepDescription)}
      />
      {apiKey ? (
        <McpClients apiKey={apiKey} />
      ) : (
        <p className={styles.text}>{t(messages.mcpConnectNeedsKey)}</p>
      )}
    </Panel>
  );
}

function McpClients({ apiKey }: { apiKey: string }) {
  const { t, labels, messages } = useMessages();
  const [client, setClient] = useState<ClientId>('claude');
  // Mesmo padrão do useTrackingCode: o endereço que a pessoa está usando, com o BASE_PATH.
  const url = getMcpServerUrl(
    typeof window === 'undefined' ? '' : window.location.origin,
    process.env.basePath,
  );

  // Nomes de produto, como no layout: não se traduzem (só "Outros" passa pelo i18n).
  const clients: { id: ClientId; label: string }[] = [
    { id: 'claude', label: 'Claude' },
    { id: 'claude-code', label: 'Claude Code' },
    { id: 'cursor', label: 'Cursor' },
    { id: 'vs-code', label: 'VS Code' },
    { id: 'other', label: t(labels.mcpOtherClients) },
  ];

  const command = getClaudeCodeCommand(url, apiKey);
  const json = getMcpJsonConfig(url, apiKey);

  return (
    <Tabs
      className={styles.tabs}
      value={client}
      onSelectionChange={key => setClient(key as ClientId)}
    >
      {/* Abaixo de 768 as cinco abas não cabem: um Select de largura toda no lugar (L12.1, 375). */}
      <div className={styles.tabList}>
        <TabList>
          {clients.map(({ id, label }) => (
            <Tab key={id} id={id}>
              {label}
            </Tab>
          ))}
        </TabList>
      </div>
      <div className={styles.tabSelect}>
        <Select
          value={client}
          onChange={value => setClient(value as ClientId)}
          triggerProps={{ 'aria-label': t(labels.mcpClient) }}
        >
          {clients.map(({ id, label }) => (
            <ListItem key={id} id={id}>
              {label}
            </ListItem>
          ))}
        </Select>
      </div>

      <TabPanel id="claude" className={styles.panel}>
        <CopyableValue label={t(labels.serverUrl)} value={url} />
        <CopyableValue label={t(labels.apiKey)} value={apiKey} />
        <div>
          <LinkButton
            href={CLAUDE_CONNECTORS}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            asAnchor
          >
            {t(labels.openClaudeConnectors)}
            <Icon>
              <ExternalLink />
            </Icon>
          </LinkButton>
        </div>
        <div className={styles.steps}>
          <ConnectionStep
            number={1}
            headingLevel={4}
            title={t(messages.mcpClaudeStep1Title)}
            description={t(messages.mcpClaudeStep1Description)}
          />
          <ConnectionStep
            number={2}
            headingLevel={4}
            title={t(messages.mcpClaudeStep2Title)}
            description={t(messages.mcpClaudeStep2Description)}
          />
          <ConnectionStep
            number={3}
            headingLevel={4}
            title={t(messages.mcpClaudeStep3Title)}
            description={t(messages.mcpClaudeStep3Description)}
          />
        </div>
      </TabPanel>

      <TabPanel id="claude-code" className={styles.panel}>
        <p className={styles.text}>{t(messages.mcpClaudeCodeIntro)}</p>
        <CodeBlock
          caption={t(labels.terminal)}
          code={command}
          action={
            <CopyButton value={command} label={t(labels.copy)} size="icon-xs" tone="success" />
          }
        />
        <p className={styles.text}>{t(messages.mcpClaudeCodeHint)}</p>
      </TabPanel>

      <TabPanel id="cursor" className={styles.panel}>
        <InstallLink
          intro={t(messages.mcpCursorIntro)}
          href={getCursorInstallLink(url, apiKey)}
          label={t(labels.addToCursor)}
        />
      </TabPanel>

      <TabPanel id="vs-code" className={styles.panel}>
        <InstallLink
          intro={t(messages.mcpVsCodeIntro)}
          href={getVsCodeInstallLink(url, apiKey)}
          label={t(labels.addToVsCode)}
        />
      </TabPanel>

      <TabPanel id="other" className={styles.panel}>
        <CopyableValue label={t(labels.serverUrl)} value={url} />
        <div className={styles.field}>
          <span className={styles.fieldLabel}>{t(labels.configuration)}</span>
          <CodeBlock
            // Nome do formato: não se traduz.
            caption="JSON"
            code={json}
            action={
              <CopyButton value={json} label={t(labels.copy)} size="icon-xs" tone="success" />
            }
          />
        </div>
        <p className={styles.text}>{t(messages.mcpOtherHint)}</p>
      </TabPanel>
    </Tabs>
  );
}

/** Cursor e VS Code: o botão de um clique e, junto dele, o aviso de que a chave vai no link. */
function InstallLink({ intro, href, label }: { intro: string; href: string; label: string }) {
  const { t, messages } = useMessages();

  return (
    <>
      <p className={styles.text}>{intro}</p>
      <div>
        <LinkButton href={href} variant="primary" asAnchor>
          {label}
        </LinkButton>
      </div>
      <Alert
        variant="info"
        title={t(messages.mcpLinkKeyTitle)}
        description={t(messages.mcpLinkKeyDescription)}
      />
    </>
  );
}
