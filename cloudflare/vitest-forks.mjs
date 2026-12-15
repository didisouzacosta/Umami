// Os testes do upstream que rodam no pool `forks` do Vitest (UMI-50). Todo o resto roda em
// `vmThreads`, que cria o jsdom uma vez por worker e deixa o `pnpm test` cerca de 5x mais rápido,
// mas divide o processo (e o `process.env`) entre os arquivos de um mesmo worker.
//
// Um arquivo entra nesta lista só quando é do upstream (não editamos) e:
// - é incompatível com o contexto de VM; ou
// - altera `process.env` direto, sem `vi.stubEnv`. O cloudflare/vitest-setup.ts restaura o ambiente
//   no fim de cada arquivo, então isso já não vaza entre arquivos; esses ficam no `forks` por
//   precaução (o valor trocado vale até o fim do próprio arquivo e o pool atual é o que o upstream
//   testa). Movê-los para o `vmThreads` é uma decisão à parte.
// Teste nosso não entra: ele altera o ambiente com `vi.stubEnv` (o `unstubEnvs` desfaz sozinho).
//
// A guarda em vitest-forks.test.ts falha quando um arquivo fora da lista altera `process.env`
// direto ou quando um nome da lista não existe mais. Importada pelo vitest.config.ts.
// Limitações da guarda (é uma busca por texto, linha a linha):
// - não pega alteração em mais de uma linha, por alias (`const env = process.env; env.X = '1'`)
//   nem pelo `Reflect.set`;
// - acusa o padrão também dentro de strings e comentários. Para citá-lo num teste, monte o
//   `process.env` em partes, como faz o vitest-forks.test.ts.

export const FORKS_POOL_FILES = [
  // Incompatíveis com o contexto de VM.
  'src/components/hooks/useReducedMotion.test.tsx',
  'src/tracker/index.test.ts',
  'src/openapi/compatibility-routing.test.ts',
  // Alteram `process.env` direto.
  'src/app/api/send/route.test.ts',
  'src/app/(main)/websites/[websiteId]/(reports)/retention/Retention.test.tsx',
  'src/queries/prisma/website.test.ts',
  'src/lib/detect.test.ts',
  'src/lib/collection-session.test.ts',
  'src/lib/request.test.ts',
  'src/lib/prisma.test.ts',
];

// As pastas onde o vitest.config.ts procura testes.
export const TEST_GLOBS = [
  'src/**/*.test.{ts,tsx}',
  'cloudflare/**/*.test.ts',
  'tests/api/coverage/**/*.test.ts',
];

/**
 * Escapa os caracteres especiais de glob de um caminho literal, como os `[websiteId]` e
 * `(reports)` das rotas do Next, para usá-lo em `include` e `exclude`.
 * @param {string} path
 */
export function escapeGlob(path) {
  return path.replace(/[\\()[\]{}*?!+@|]/g, '\\$&');
}

export const FORKS_POOL_GLOBS = FORKS_POOL_FILES.map(escapeGlob);

const ENV_MUTATIONS = [
  // `process.env.X = ...`, `process.env['X'] = ...`, `process.env = ...` e os compostos (`+=`,
  // `||=` etc.). O `??=` fica de fora: só preenche um padrão que falta (como o
  // `APP_SECRET ??= 'test-app-secret'` de três testes do upstream) e nunca troca um valor.
  /\bprocess\.env(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\[[^\]]+\])?\s*(?:[-+*/%|&^]|\|\||&&|<<|>>>?|\*\*)?=(?!=)/,
  /\bdelete\s+process\.env\b/,
  /\bObject\.assign\(\s*process\.env\b/,
];

/**
 * As linhas (a partir de 1) em que o código altera `process.env` direto.
 * @param {string} source
 * @returns {number[]}
 */
export function findEnvMutations(source) {
  return source
    .split('\n')
    .flatMap((line, index) => (ENV_MUTATIONS.some(re => re.test(line)) ? [index + 1] : []));
}

/**
 * Confere os arquivos de teste contra a lista do pool `forks`.
 * @param {{ files: { path: string, source: string }[], forks: string[] }} input
 * @returns {{ violations: { path: string, lines: number[] }[], missing: string[] }}
 */
export function checkForksPool({ files, forks }) {
  const inForks = new Set(forks);
  const existing = new Set(files.map(file => file.path));
  const violations = files
    .filter(file => !inForks.has(file.path))
    .map(file => ({ path: file.path, lines: findEnvMutations(file.source) }))
    .filter(file => file.lines.length > 0);
  const missing = forks.filter(path => !existing.has(path));
  return { violations, missing };
}

/**
 * A mensagem de falha da guarda, com o arquivo e a saída para cada problema.
 * @param {{ violations: { path: string, lines: number[] }[], missing: string[] }} result
 */
export function formatForksPoolReport({ violations, missing }) {
  return [
    ...violations.map(
      ({ path, lines }) =>
        `${path}:${lines.join(',')} altera process.env direto. Use vi.stubEnv (o unstubEnvs desfaz ` +
        'depois de cada teste); se o arquivo é do upstream, ponha-o em cloudflare/vitest-forks.mjs.',
    ),
    ...missing.map(
      path => `${path} está em cloudflare/vitest-forks.mjs, mas não existe mais. Tire-o da lista.`,
    ),
  ].join('\n');
}
