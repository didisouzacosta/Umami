import { describe, expect, test, vi } from 'vitest';

// Online agora (E0.6.10): a atividade do tempo real traz a cidade e a região da sessão, nas duas
// bases. Quem decide se elas saem na resposta é a rota.
async function loadQuery(mode: 'prisma' | 'clickhouse') {
  vi.resetModules();

  const parsed = { queryParams: {}, filterQuery: '', cohortQuery: '', dateQuery: '' };
  const prismaRawQuery = vi.fn().mockResolvedValue([]);
  const clickhouseRawQuery = vi.fn().mockResolvedValue([]);

  vi.doMock('@/lib/db', () => ({
    CLICKHOUSE: 'clickhouse',
    PRISMA: 'prisma',
    runQuery: vi.fn((queries: Record<string, () => unknown>) => queries[mode]()),
  }));
  vi.doMock('@/lib/prisma', () => ({
    default: { rawQuery: prismaRawQuery, parseFilters: vi.fn().mockReturnValue(parsed) },
  }));
  vi.doMock('@/lib/clickhouse', () => ({
    default: { rawQuery: clickhouseRawQuery, parseFilters: vi.fn().mockReturnValue(parsed) },
  }));

  const { getRealtimeActivity } = await import('./getRealtimeActivity');
  await getRealtimeActivity('website-1', {} as any);

  return String((mode === 'prisma' ? prismaRawQuery : clickhouseRawQuery).mock.calls[0][0]);
}

describe('getRealtimeActivity', () => {
  test('Postgres: cidade e região da sessão', async () => {
    const sql = await loadQuery('prisma');

    expect(sql).toMatch(/session\.region,/);
    expect(sql).toMatch(/session\.city,/);
    expect(sql).toMatch(/limit 100/);
  });

  test('ClickHouse: cidade e região do evento', async () => {
    const sql = await loadQuery('clickhouse');

    expect(sql).toMatch(/\bregion,/);
    expect(sql).toMatch(/\bcity,/);
    expect(sql).toMatch(/limit 100/);
  });
});
