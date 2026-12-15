import { beforeEach, expect, test, vi } from 'vitest';
import { ENTITY_TYPE } from '@/lib/constants';
import { getQueryFilters, parseRequest } from '@/lib/request';
import { canViewWebsite } from '@/permissions/website';
import { getRealtimeData } from '@/queries/sql';
import { GET } from './route';

vi.mock('@/lib/request', () => ({
  parseRequest: vi.fn(),
  getQueryFilters: vi.fn(),
}));

// Use the real share permission logic so the test covers how share types are scoped.
vi.mock('@/permissions', async () => import('@/permissions/share'));

vi.mock('@/permissions/website', () => ({
  canViewWebsite: vi.fn(),
}));

vi.mock('@/queries/sql', () => ({
  getRealtimeData: vi.fn(),
}));

const realtimeData = {
  countries: { US: 1 },
  urls: { '/': 1 },
  referrers: {},
  events: [
    {
      __type: 'pageview',
      sessionId: 'session-1',
      urlPath: '/',
      country: 'US',
      region: 'US-CA',
      city: 'San Francisco',
    },
  ],
  series: { views: [{ x: '2026-10-26T00:00:00Z', y: 1 }], visitors: [] },
  totals: { views: 1, visitors: 1, events: 0, countries: 1 },
  timestamp: 0,
};

const params = Promise.resolve({ websiteId: 'website-1' });

function mockAuth(auth: any) {
  vi.mocked(parseRequest).mockResolvedValue({ auth, query: {}, error: undefined } as any);
}

async function getRealtime() {
  return GET(new Request('http://localhost/api/realtime/website-1'), { params });
}

beforeEach(() => {
  vi.mocked(canViewWebsite).mockReset();
  vi.mocked(getQueryFilters).mockResolvedValue({} as any);
  vi.mocked(getRealtimeData).mockResolvedValue(realtimeData as any);
});

// Board realtime components only render totals and series. The event log carries
// per-visitor rows (session id, path, device, country), so a public board link must
// not expose it, while the board's realtime widgets keep working.
test('board shares get realtime aggregates without the visitor event log', async () => {
  mockAuth({
    shareToken: { shareType: ENTITY_TYPE.board, websiteIds: ['website-1'], parameters: {} },
  });

  const response = await getRealtime();
  const body = await response.json();

  expect(response.status).toBe(200);
  expect(body.events).toEqual([]);
  expect(body.series).toEqual(realtimeData.series);
  expect(body.totals).toEqual(realtimeData.totals);
});

// The realtime page for a shared website renders the event log, so it must stay intact.
test('website shares with realtime enabled keep the visitor event log', async () => {
  mockAuth({
    shareToken: {
      shareType: ENTITY_TYPE.website,
      websiteId: 'website-1',
      parameters: { realtime: true },
    },
  });

  const body = await (await getRealtime()).json();

  expect(body.events).toEqual([
    { __type: 'pageview', sessionId: 'session-1', urlPath: '/', country: 'US' },
  ]);
});

// Cidade e região (E0.6.10, Online agora) só para quem tem acesso próprio ao site.
test('website shares never get the city or region of a visitor', async () => {
  mockAuth({
    shareToken: { shareType: ENTITY_TYPE.website, websiteId: 'website-1', parameters: {} },
  });

  const body = await (await getRealtime()).json();

  expect(body.events).toHaveLength(1);
  for (const event of body.events) {
    expect(event).not.toHaveProperty('city');
    expect(event).not.toHaveProperty('region');
    expect(event.country).toBe('US');
  }
});

test('board shares get no city or region anywhere in the response', async () => {
  mockAuth({
    shareToken: { shareType: ENTITY_TYPE.board, websiteIds: ['website-1'], parameters: {} },
  });

  const text = await (await getRealtime()).text();

  expect(text).not.toContain('San Francisco');
  expect(text).not.toContain('US-CA');
});

test('logged-in users with website access keep the visitor event log, with city and region', async () => {
  vi.mocked(canViewWebsite).mockResolvedValue(true);
  mockAuth({ user: { id: 'user-1' } });

  const body = await (await getRealtime()).json();

  expect(body.events).toEqual(realtimeData.events);
  expect(body.events[0]).toMatchObject({ city: 'San Francisco', region: 'US-CA' });
});

// A share link sent alongside a session only grants the share's scope.
test('logged-in users reading through a share link without their own access get no city', async () => {
  vi.mocked(canViewWebsite).mockResolvedValue(false);
  mockAuth({
    user: { id: 'user-2' },
    shareToken: {
      shareType: ENTITY_TYPE.website,
      websiteId: 'website-1',
      parameters: { realtime: true },
    },
  });

  const body = await (await getRealtime()).json();

  expect(body.events).toHaveLength(1);
  expect(body.events[0]).not.toHaveProperty('city');
  expect(body.events[0]).not.toHaveProperty('region');
});

test('shares without realtime access are still rejected', async () => {
  mockAuth({
    shareToken: {
      shareType: ENTITY_TYPE.website,
      websiteId: 'website-1',
      parameters: { overview: true },
    },
  });

  const response = await getRealtime();

  expect(response.status).toBe(401);
  expect(getRealtimeData).not.toHaveBeenCalled();
});
