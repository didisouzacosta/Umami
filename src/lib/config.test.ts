import { afterEach, describe, expect, test, vi } from 'vitest';
import { getConfig } from './config';

vi.mock('@/lib/db', () => ({ isRelationalOnly: () => true }));

afterEach(() => vi.unstubAllEnvs());

describe('getConfig mcpEnabled', () => {
  test('is true only when MCP_ENABLED is exactly "1"', () => {
    vi.stubEnv('MCP_ENABLED', '1');
    expect(getConfig().mcpEnabled).toBe(true);
  });

  test.each([undefined, '', '0', 'true', ' 1'])('is false for MCP_ENABLED=%s', value => {
    vi.stubEnv('MCP_ENABLED', value);
    expect(getConfig().mcpEnabled).toBe(false);
  });

  test('exposes only the boolean, never the raw environment value', () => {
    vi.stubEnv('MCP_ENABLED', '1');
    const config = getConfig();
    expect(Object.values(config)).not.toContain('1');
    expect(Object.keys(config)).not.toContain('MCP_ENABLED');
  });
});
