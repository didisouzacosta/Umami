import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  parseRequest: vi.fn(),
  getAllUserTeams: vi.fn(),
  addTeamBillingStatus: vi.fn(),
}));

vi.mock('@/lib/request', () => ({
  parseRequest: mocks.parseRequest,
}));

vi.mock('@/queries/prisma', () => ({
  getAllUserTeams: mocks.getAllUserTeams,
}));

vi.mock('@/lib/load', () => ({
  addTeamBillingStatus: mocks.addTeamBillingStatus,
}));

import { POST } from './route';

beforeEach(() => {
  mocks.parseRequest.mockReset();
  mocks.getAllUserTeams.mockResolvedValue([]);
  mocks.addTeamBillingStatus.mockImplementation(async teams => teams);
});

function verifyRequest() {
  return new Request('http://localhost/api/auth/verify', { method: 'POST' });
}

test('POST returns the session user and teams without a password flag', async () => {
  // UMI-4.6: there is no password to change, so the flag is gone from the response.
  mocks.parseRequest.mockResolvedValue({
    auth: { user: { id: 'admin-1', username: 'admin' }, passwordChangeRequired: true },
    error: undefined,
  });
  mocks.getAllUserTeams.mockResolvedValue([{ id: 'team-1' }]);

  const response = await POST(verifyRequest());
  const data = await response.json();

  expect(data).toEqual({ id: 'admin-1', username: 'admin', teams: [{ id: 'team-1' }] });
  expect(data).not.toHaveProperty('passwordChangeRequired');
});
