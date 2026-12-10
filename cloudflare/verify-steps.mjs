// Lógica pura do `pnpm verify` (scripts/verify.mjs): os passos do job "Testes e build" do CI
// (.github/workflows/cloudflare.yml) e a busca de segredos com o Gitleaks. Sem efeitos colaterais,
// para ser testada em verify-steps.test.ts; quem executa os comandos é o scripts/verify.mjs.

// As mesmas pastas do passo "Lint (código do fork)" do CI.
export const FORK_LINT_PATHS = [
  'cloudflare',
  'src/lib/mail',
  'src/lib/magic-link',
  'src/app/api/auth',
];

// As mesmas variáveis do `env` do workflow. Nenhuma é segredo: só valores falsos para o build.
export const CI_ENV = {
  APP_SECRET: 'test-app-secret-not-for-production',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/dummy',
  SKIP_DB_CHECK: '1',
  NEXT_TELEMETRY_DISABLED: '1',
};

export const DEFAULT_BASE = 'origin/develop';

const GITLEAKS_FLAGS = ['--redact', '--no-banner', '--verbose'];

/**
 * O pnpm que chamou o script. Dentro de `pnpm verify` o pnpm nem sempre está no PATH, mas o
 * `npm_execpath` aponta para ele (binário nativo ou arquivo JavaScript). O de outro gerenciador
 * (`npm run verify`) é ignorado: os passos usam comandos do pnpm.
 * @param {Record<string, string | undefined>} env
 * @param {string} nodePath
 * @returns {{ cmd: string, prefix: string[] }}
 */
export function pnpmCommand(env, nodePath) {
  const execPath = env.npm_execpath;
  if (!execPath || !/(^|[\\/])pnpm[^\\/]*$/.test(execPath)) return { cmd: 'pnpm', prefix: [] };
  if (/\.[cm]?js$/.test(execPath)) return { cmd: nodePath, prefix: [execPath] };
  return { cmd: execPath, prefix: [] };
}

/**
 * Os passos do job "Testes e build", na ordem do CI. O install com lockfile congelado pega o
 * package.json alterado sem o pnpm-lock.yaml, que o node_modules local esconderia.
 * `label` é o que vai para o log, sem o caminho longo do binário.
 * @param {{ cmd: string, prefix: string[] }} pnpm
 * @returns {{ name: string, label: string, cmd: string, args: string[] }[]}
 */
export function verifySteps(pnpm) {
  const run = (name, ...args) => ({
    name,
    label: ['pnpm', ...args].join(' '),
    cmd: pnpm.cmd,
    args: [...pnpm.prefix, ...args],
  });
  return [
    run('Dependências (lockfile congelado)', 'install', '--frozen-lockfile'),
    run('Lint (código do fork)', 'exec', 'biome', 'lint', ...FORK_LINT_PATHS),
    run('Pacotes do workspace', 'build:packages'),
    run('Testes', 'test'),
    run('Build da Cloudflare', 'build'),
  ];
}

/** @param {string} [base] */
export function commitRange(base = DEFAULT_BASE) {
  return `${base}..HEAD`;
}

/**
 * Lista de arquivos separada por NUL (saída de `git ls-files -z`).
 * @param {string} output
 */
export function parseFileList(output) {
  return output.split('\0').filter(Boolean);
}

/**
 * Decide o que o Gitleaks escaneia: os commits da branch que ainda não estão na base, as mudanças
 * staged e não staged dos arquivos rastreados (`--pre-commit`) e cada arquivo novo não rastreado.
 * @param {{ installed: boolean, baseExists: boolean, base?: string, untracked: string[] }} input
 * @returns {{ commands: { name: string, cmd: string, args: string[] }[], warning?: string, error?: string }}
 */
export function gitleaksPlan({ installed, baseExists, base = DEFAULT_BASE, untracked }) {
  if (!installed) {
    return {
      commands: [],
      warning:
        'Gitleaks não instalado: a busca de segredos foi pulada. Instale com `brew install gitleaks`.',
    };
  }

  if (!baseExists) {
    return {
      commands: [],
      error: `A base ${base} não existe neste clone. Rode \`git fetch origin develop\` e tente de novo.`,
    };
  }

  const gitleaks = (name, ...args) => ({ name, cmd: 'gitleaks', args });
  return {
    commands: [
      gitleaks(
        `Gitleaks: commits ${commitRange(base)}`,
        'git',
        ...GITLEAKS_FLAGS,
        `--log-opts=${commitRange(base)}`,
      ),
      gitleaks('Gitleaks: mudanças staged', 'git', ...GITLEAKS_FLAGS, '--pre-commit', '--staged'),
      gitleaks('Gitleaks: mudanças não staged', 'git', ...GITLEAKS_FLAGS, '--pre-commit'),
      ...untracked.map(file =>
        gitleaks(`Gitleaks: arquivo novo ${file}`, 'dir', ...GITLEAKS_FLAGS, '--', file),
      ),
    ],
  };
}
