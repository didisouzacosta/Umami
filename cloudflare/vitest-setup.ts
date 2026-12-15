// Setup do fork, depois do src/test/setup.ts do upstream (UMI-50). Restaura o process.env no fim de
// cada arquivo de teste, para que nada vaze para o próximo arquivo do mesmo worker no vmThreads.
import { afterAll, vi } from 'vitest';
import { restoreEnv, snapshotEnv } from './vitest-env.mjs';

const snapshot = snapshotEnv(process.env);

afterAll(() => {
  vi.unstubAllEnvs();
  restoreEnv(process.env, snapshot);
});
