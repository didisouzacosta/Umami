import { Tag, TagGroup } from '@umami/react-zen';
import { Panel } from '@/components/common/Panel';
import { useMessages } from '@/components/hooks';
import { MCP_TOOL_COUNT, MCP_TOOL_GROUPS, type McpToolGroupId } from '@/lib/connections/mcp';
import styles from './McpPage.module.css';

// O nome de cada grupo (as ferramentas, em si, não são traduzidas).
const GROUP_LABELS: Record<McpToolGroupId, string> = {
  websites: 'mcpGroupWebsites',
  statsAndTraffic: 'mcpGroupStatsAndTraffic',
  events: 'mcpGroupEvents',
  sessions: 'mcpGroupSessions',
  realtime: 'mcpGroupRealtime',
  goalsAndRevenue: 'mcpGroupGoalsAndRevenue',
  funnelsAndJourneys: 'mcpGroupFunnelsAndJourneys',
  retentionAndAttribution: 'mcpGroupRetentionAndAttribution',
  performance: 'mcpGroupPerformance',
  annotationsAndSegments: 'mcpGroupAnnotationsAndSegments',
};

const EXAMPLES = ['mcpExample1', 'mcpExample2', 'mcpExample3'];

/** "O que a IA consegue ver": os grupos de ferramentas, os exemplos e, recolhida, a lista completa. */
export function McpTools() {
  const { t, labels, messages } = useMessages();

  return (
    <Panel>
      <div className={styles.toolsHeading}>
        <h3 className={styles.sectionTitle}>{t(labels.whatAiCanSee)}</h3>
        <p className={styles.text}>{t(messages.mcpToolsDescription, { count: MCP_TOOL_COUNT })}</p>
      </div>
      <TagGroup aria-label={t(labels.whatAiCanSee)} className={styles.tags}>
        {MCP_TOOL_GROUPS.map(({ id }) => (
          <Tag key={id} id={id}>
            {t(labels[GROUP_LABELS[id]])}
          </Tag>
        ))}
      </TagGroup>
      <div className={styles.examples}>
        <h4 className={styles.subTitle}>{t(labels.tryAsking)}</h4>
        {EXAMPLES.map(key => (
          <p key={key} className={styles.example}>
            {t(messages[key])}
          </p>
        ))}
      </div>
      <details className={styles.toolList}>
        <summary>{t(messages.mcpShowTools, { count: MCP_TOOL_COUNT })}</summary>
        <dl>
          {MCP_TOOL_GROUPS.map(({ id, tools }) => (
            <div key={id}>
              <dt>{t(labels[GROUP_LABELS[id]])}</dt>
              <dd>
                {tools.map(tool => (
                  <code key={tool}>{tool}</code>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </Panel>
  );
}
