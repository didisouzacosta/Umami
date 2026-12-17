import { describe, expect, it } from 'vitest';
// Caminho relativo de propósito: o teste não depende do `dist` do pacote.
import { allTools } from '../../../packages/mcp/src/tools/index';
import {
  getBearer,
  getClaudeCodeCommand,
  getCursorInstallLink,
  getMcpJsonConfig,
  getMcpKeyName,
  getMcpServerUrl,
  getVsCodeInstallLink,
  MCP_TOOL_GROUPS,
  MCP_TOOL_COUNT,
} from './mcp';

const URL_ = 'https://analytics.exemplo.com.br/mcp';
const KEY = 'umami_abc123';

describe('getMcpServerUrl', () => {
  it('junta a origem e /mcp sem basePath', () => {
    expect(getMcpServerUrl('https://analytics.exemplo.com.br')).toBe(URL_);
    expect(getMcpServerUrl('https://analytics.exemplo.com.br', '')).toBe(URL_);
  });

  it('põe o basePath no meio', () => {
    expect(getMcpServerUrl('https://exemplo.com', '/umami')).toBe('https://exemplo.com/umami/mcp');
  });

  it('não dobra a barra quando o basePath ou a origem terminam em barra', () => {
    expect(getMcpServerUrl('https://exemplo.com', '/umami/')).toBe('https://exemplo.com/umami/mcp');
    expect(getMcpServerUrl('https://exemplo.com/')).toBe('https://exemplo.com/mcp');
  });
});

describe('getMcpKeyName', () => {
  const date = new Date(2026, 11, 17, 12);

  it('usa a data curta do idioma', () => {
    expect(getMcpKeyName(date, 'pt-BR')).toBe('MCP · 17/12/2026');
    expect(getMcpKeyName(date, 'en-US')).toBe('MCP · 12/17/2026');
  });
});

describe('getBearer', () => {
  it('monta o valor do cabeçalho Authorization', () => {
    expect(getBearer(KEY)).toBe('Bearer umami_abc123');
  });
});

describe('getClaudeCodeCommand', () => {
  it('é o comando em três linhas do layout', () => {
    expect(getClaudeCodeCommand(URL_, KEY)).toBe(
      [
        'claude mcp add --transport http umami \\',
        `  ${URL_} \\`,
        '  --header "Authorization: Bearer umami_abc123"',
      ].join('\n'),
    );
  });
});

describe('getMcpJsonConfig', () => {
  it('traz a URL e o cabeçalho Bearer em mcpServers.umami', () => {
    const config = JSON.parse(getMcpJsonConfig(URL_, KEY));

    expect(config).toEqual({
      mcpServers: { umami: { url: URL_, headers: { Authorization: 'Bearer umami_abc123' } } },
    });
  });
});

describe('getCursorInstallLink', () => {
  it('abre o Cursor com o nome e a configuração em base64', () => {
    const link = getCursorInstallLink(URL_, KEY);
    const prefix = 'cursor://anysphere.cursor-deeplink/mcp/install?';

    expect(link.startsWith(prefix)).toBe(true);

    const params = new URLSearchParams(link.slice(prefix.length));
    expect(params.get('name')).toBe('umami');

    const encoded = link.slice(link.indexOf('config=') + 'config='.length);
    const config = JSON.parse(atob(decodeURIComponent(encoded)));
    expect(config).toEqual({ url: URL_, headers: { Authorization: 'Bearer umami_abc123' } });
  });
});

describe('getVsCodeInstallLink', () => {
  it('leva o JSON da instalação, codificado na URL', () => {
    const link = getVsCodeInstallLink(URL_, KEY);
    const prefix = 'vscode:mcp/install?';

    expect(link.startsWith(prefix)).toBe(true);
    expect(JSON.parse(decodeURIComponent(link.slice(prefix.length)))).toEqual({
      name: 'umami',
      type: 'http',
      url: URL_,
      headers: { Authorization: 'Bearer umami_abc123' },
    });
  });
});

describe('MCP_TOOL_GROUPS', () => {
  const names = MCP_TOOL_GROUPS.flatMap(group => group.tools);

  it('tem os dez grupos do layout', () => {
    expect(MCP_TOOL_GROUPS).toHaveLength(10);
  });

  it('não repete ferramenta', () => {
    expect(new Set(names).size).toBe(names.length);
  });

  it('é exatamente a lista de ferramentas do pacote @umami/mcp', () => {
    const packageNames = allTools.map(tool => tool.name);

    expect([...names].sort()).toEqual([...packageNames].sort());
    expect(names).toHaveLength(23);
    expect(MCP_TOOL_COUNT).toBe(23);
  });
});
