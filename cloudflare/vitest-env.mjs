// Foto e restauração do process.env entre arquivos de teste (UMI-50). No pool vmThreads os
// arquivos de um worker dividem o process.env, e o `unstubEnvs` do Vitest só desfaz os stubs
// antes de cada teste: um vi.stubEnv no último teste de um arquivo (ou num beforeAll) vazaria
// para o arquivo seguinte. O cloudflare/vitest-setup.ts tira a foto antes do arquivo e restaura
// depois dele.

/**
 * @param {Record<string, string | undefined>} env
 * @returns {Record<string, string | undefined>}
 */
export function snapshotEnv(env) {
  return { ...env };
}

/**
 * Volta o ambiente à foto, no mesmo objeto: apaga as chaves novas e repõe as trocadas.
 * @param {Record<string, string | undefined>} env
 * @param {Record<string, string | undefined>} snapshot
 */
export function restoreEnv(env, snapshot) {
  for (const key of Object.keys(env)) {
    if (!Object.hasOwn(snapshot, key)) delete env[key];
  }
  for (const [key, value] of Object.entries(snapshot)) {
    if (env[key] !== value) env[key] = value;
  }
}
