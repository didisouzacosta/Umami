import { spawnSync } from 'node:child_process';
import { ROOT_DIR } from '../paths';

/**
 * Direct SQL access to the database behind the server under test.
 *
 * The suite only needs it to plant Magic Link tokens (see helpers/auth.ts): there is no
 * password login and no e-mail inbox in the harness. It runs `psql` inside the `db`
 * service of the Compose stack (`docker compose exec`). The project name comes from
 * UMAMI_TEST_COMPOSE_PROJECT (set by scripts/test-api.ts), then COMPOSE_PROJECT_NAME,
 * then `umami-api-test`. A server started some other way (PLAYWRIGHT_BASE_URL) must use
 * that `db` service as its database.
 *
 * Callers must only pass values they validated (UUIDs, hex digests): the SQL is sent as
 * one string.
 */
const COMPOSE_FILE = 'docker-compose.test.yml';
const DEFAULT_PROJECT = 'umami-api-test';

export function runSql(sql: string): string {
  const project =
    process.env.UMAMI_TEST_COMPOSE_PROJECT || process.env.COMPOSE_PROJECT_NAME || DEFAULT_PROJECT;
  const args = [
    'compose',
    '-f',
    COMPOSE_FILE,
    '-p',
    project,
    'exec',
    '-T',
    'db',
    'psql',
    '-U',
    'umami',
    '-d',
    'umami',
    '-v',
    'ON_ERROR_STOP=1',
    '-q',
    '-t',
    '-A',
    '-c',
    sql,
  ];
  const result = spawnSync('docker', args, { cwd: ROOT_DIR, encoding: 'utf8' });

  if (result.error || result.status !== 0) {
    throw new Error(
      `SQL against the test database failed (docker exited with ${result.status}): ` +
        `${result.error?.message ?? result.stderr}. ` +
        `The suite needs the \`db\` service of the Compose project "${project}" (see pnpm test:api).`,
    );
  }

  return result.stdout.trim();
}
