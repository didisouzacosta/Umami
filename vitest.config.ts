import { fileURLToPath } from 'node:url';
import replace from '@rollup/plugin-replace';
import { configDefaults, defineConfig } from 'vitest/config';
import { FORKS_POOL_GLOBS, TEST_GLOBS } from './cloudflare/vitest-forks.mjs';

export default defineConfig({
  plugins: [
    replace({
      __COLLECT_API_HOST__: '',
      __COLLECT_API_ENDPOINT__: '/api/send',
      delimiters: ['', ''],
      preventAssignment: true,
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts', './cloudflare/vitest-setup.ts'],
    // Desfaz todo vi.stubEnv antes de cada teste; o cloudflare/vitest-setup.ts restaura o
    // process.env no fim de cada arquivo. No vmThreads o process.env é do worker.
    unstubEnvs: true,
    // Dois pools (UMI-50): o vmThreads cria o jsdom uma vez por worker e é ~5x mais rápido; os
    // testes do upstream que não aguentam dividir o processo ficam no forks
    // (lista e guarda em cloudflare/vitest-forks.mjs).
    projects: [
      {
        extends: true,
        test: {
          name: 'vmThreads',
          pool: 'vmThreads',
          include: TEST_GLOBS,
          exclude: [...configDefaults.exclude, ...FORKS_POOL_GLOBS],
        },
      },
      {
        extends: true,
        test: {
          name: 'forks',
          pool: 'forks',
          include: FORKS_POOL_GLOBS,
        },
      },
    ],
  },
});
