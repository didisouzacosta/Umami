// Lógica pura da página MCP (Configurações → Conexões): URL do servidor, nome da chave e a
// configuração de cada cliente. Sem React, para testar à parte. A chave entra nos textos gerados e em
// nenhum outro lugar: nada daqui grava, registra ou envia.
import { formatDate } from '@/lib/date';

const SERVER_NAME = 'umami';

/** `${origin}${basePath}/mcp`, sem barra dobrada. */
export function getMcpServerUrl(origin: string, basePath = '') {
  const base = `${origin.replace(/\/+$/, '')}${basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}` : ''}`;

  return `${base}/mcp`;
}

/** "MCP · 17/12/2026": a data curta no idioma de quem gera a chave (decisão 7 da UMI-30). */
export function getMcpKeyName(date: Date, locale: string) {
  return `MCP · ${formatDate(date, 'P', locale)}`;
}

export function getBearer(key: string) {
  return `Bearer ${key}`;
}

/** O comando da aba Claude Code, em três linhas como no layout. */
export function getClaudeCodeCommand(url: string, key: string) {
  return [
    `claude mcp add --transport http ${SERVER_NAME} \\`,
    `  ${url} \\`,
    `  --header "Authorization: ${getBearer(key)}"`,
  ].join('\n');
}

/** O JSON da aba Outros (`mcpServers`, o formato que a maioria dos clientes lê). */
export function getMcpJsonConfig(url: string, key: string) {
  return JSON.stringify(
    { mcpServers: { [SERVER_NAME]: { url, headers: { Authorization: getBearer(key) } } } },
    null,
    2,
  );
}

/** Instalação de um clique no Cursor: a configuração vai em base64 no parâmetro `config`. */
export function getCursorInstallLink(url: string, key: string) {
  const config = btoa(JSON.stringify({ url, headers: { Authorization: getBearer(key) } }));

  return `cursor://anysphere.cursor-deeplink/mcp/install?name=${SERVER_NAME}&config=${encodeURIComponent(config)}`;
}

/** Instalação de um clique no VS Code: o JSON do servidor, codificado na URL. */
export function getVsCodeInstallLink(url: string, key: string) {
  const config = {
    name: SERVER_NAME,
    type: 'http',
    url,
    headers: { Authorization: getBearer(key) },
  };

  return `vscode:mcp/install?${encodeURIComponent(JSON.stringify(config))}`;
}

export type McpToolGroupId =
  | 'websites'
  | 'statsAndTraffic'
  | 'events'
  | 'sessions'
  | 'realtime'
  | 'goalsAndRevenue'
  | 'funnelsAndJourneys'
  | 'retentionAndAttribution'
  | 'performance'
  | 'annotationsAndSegments';

/**
 * As ferramentas do `@umami/mcp` (packages/mcp/src/tools/index.ts), nos dez grupos do layout. A lista
 * é fixa aqui porque importar o pacote no navegador puxaria o servidor; o teste trava a diferença.
 */
export const MCP_TOOL_GROUPS: { id: McpToolGroupId; tools: string[] }[] = [
  { id: 'websites', tools: ['list_websites', 'get_website_daterange'] },
  {
    id: 'statsAndTraffic',
    tools: ['get_website_stats', 'get_website_traffic', 'get_website_metrics'],
  },
  {
    id: 'events',
    tools: ['get_events', 'get_event_stats', 'get_event_series', 'get_event_properties'],
  },
  { id: 'sessions', tools: ['get_sessions', 'get_session_stats', 'get_session'] },
  { id: 'realtime', tools: ['get_realtime'] },
  { id: 'goalsAndRevenue', tools: ['get_goals', 'get_revenue'] },
  { id: 'funnelsAndJourneys', tools: ['list_funnels', 'run_funnel', 'run_journey'] },
  { id: 'retentionAndAttribution', tools: ['run_retention', 'run_attribution'] },
  { id: 'performance', tools: ['get_performance'] },
  { id: 'annotationsAndSegments', tools: ['get_annotations', 'list_segments'] },
];

export const MCP_TOOL_COUNT = MCP_TOOL_GROUPS.reduce((total, group) => total + group.tools.length, 0);
