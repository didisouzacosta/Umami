import { describe, expect, it } from 'vitest';
import {
  CI_ENV,
  commitRange,
  DEFAULT_BASE,
  FORK_LINT_PATHS,
  gitleaksPlan,
  parseFileList,
  pnpmCommand,
  verifySteps,
} from './verify-steps.mjs';

const PNPM = { cmd: 'pnpm', prefix: [] as string[] };

describe('pnpmCommand', () => {
  it('usa o pnpm do PATH quando não há npm_execpath', () => {
    expect(pnpmCommand({}, '/usr/bin/node')).toEqual({ cmd: 'pnpm', prefix: [] });
  });

  it('executa direto o binário nativo do pnpm que chamou o script', () => {
    expect(pnpmCommand({ npm_execpath: '/x/pnpm.native' }, '/usr/bin/node')).toEqual({
      cmd: '/x/pnpm.native',
      prefix: [],
    });
  });

  it('roda pelo node quando o npm_execpath é um arquivo JavaScript', () => {
    expect(pnpmCommand({ npm_execpath: '/x/pnpm.cjs' }, '/usr/bin/node')).toEqual({
      cmd: '/usr/bin/node',
      prefix: ['/x/pnpm.cjs'],
    });
  });

  it('ignora o npm_execpath de outro gerenciador (npm, yarn) e usa o pnpm do PATH', () => {
    expect(pnpmCommand({ npm_execpath: '/x/npm/bin/npm-cli.js' }, '/usr/bin/node')).toEqual({
      cmd: 'pnpm',
      prefix: [],
    });
    expect(pnpmCommand({ npm_execpath: '/x/yarn/bin/yarn.js' }, '/usr/bin/node')).toEqual({
      cmd: 'pnpm',
      prefix: [],
    });
  });
});

describe('verifySteps', () => {
  it('segue a ordem do job "Testes e build" do CI', () => {
    const steps = verifySteps(PNPM);
    expect(steps.map(s => [s.cmd, ...s.args].join(' '))).toEqual([
      'pnpm install --frozen-lockfile',
      `pnpm exec biome lint ${FORK_LINT_PATHS.join(' ')}`,
      'pnpm build:packages',
      'pnpm test',
      'pnpm build',
    ]);
  });

  it('faz o lint nas mesmas pastas do CI', () => {
    expect(FORK_LINT_PATHS).toEqual([
      'cloudflare',
      'src/lib/mail',
      'src/lib/magic-link',
      'src/app/api/auth',
    ]);
  });

  it('prefixa os argumentos quando o pnpm roda pelo node', () => {
    for (const step of verifySteps({ cmd: '/usr/bin/node', prefix: ['/x/pnpm.cjs'] })) {
      expect(step.cmd).toBe('/usr/bin/node');
      expect(step.args[0]).toBe('/x/pnpm.cjs');
    }
  });

  it('mostra no log só "pnpm" e os argumentos, sem o caminho do binário', () => {
    const steps = verifySteps({ cmd: '/longo/store/pnpm', prefix: [] });
    expect(steps.map(s => s.label)).toEqual([
      'pnpm install --frozen-lockfile',
      `pnpm exec biome lint ${FORK_LINT_PATHS.join(' ')}`,
      'pnpm build:packages',
      'pnpm test',
      'pnpm build',
    ]);
  });

  it('dá nome a todos os passos', () => {
    for (const step of verifySteps(PNPM)) expect(step.name).toBeTruthy();
  });

  it('usa as mesmas variáveis de ambiente do CI, sem valores reais', () => {
    expect(CI_ENV).toEqual({
      APP_SECRET: 'test-app-secret-not-for-production',
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/dummy',
      SKIP_DB_CHECK: '1',
      NEXT_TELEMETRY_DISABLED: '1',
    });
  });
});

describe('commitRange', () => {
  it('compara com a origin/develop por padrão', () => {
    expect(DEFAULT_BASE).toBe('origin/develop');
    expect(commitRange()).toBe('origin/develop..HEAD');
  });

  it('aceita outra base', () => {
    expect(commitRange('origin/main')).toBe('origin/main..HEAD');
  });
});

describe('parseFileList', () => {
  it('lê uma lista separada por NUL e ignora vazios', () => {
    expect(parseFileList('a.txt\0dir/b c.ts\0')).toEqual(['a.txt', 'dir/b c.ts']);
    expect(parseFileList('')).toEqual([]);
  });
});

describe('gitleaksPlan', () => {
  it('sem o Gitleaks instalado, só avisa como instalar e não roda nada', () => {
    const plan = gitleaksPlan({ installed: false, baseExists: true, untracked: [] });
    expect(plan.commands).toEqual([]);
    expect(plan.error).toBeUndefined();
    expect(plan.warning).toMatch(/brew install gitleaks/);
  });

  it('com o Gitleaks, escaneia os commits da branch e as mudanças staged e não staged', () => {
    const plan = gitleaksPlan({ installed: true, baseExists: true, untracked: [] });
    expect(plan.warning).toBeUndefined();
    expect(plan.commands.map(c => [c.cmd, ...c.args].join(' '))).toEqual([
      'gitleaks git --redact --no-banner --verbose --log-opts=origin/develop..HEAD',
      'gitleaks git --redact --no-banner --verbose --pre-commit --staged',
      'gitleaks git --redact --no-banner --verbose --pre-commit',
    ]);
  });

  it('escaneia cada arquivo novo ainda não rastreado pelo git', () => {
    const plan = gitleaksPlan({
      installed: true,
      baseExists: true,
      untracked: ['novo.txt', 'pasta/outro.ts'],
    });
    expect(plan.commands.slice(3).map(c => [c.cmd, ...c.args].join(' '))).toEqual([
      'gitleaks dir --redact --no-banner --verbose -- novo.txt',
      'gitleaks dir --redact --no-banner --verbose -- pasta/outro.ts',
    ]);
  });

  it('usa a base informada no intervalo de commits', () => {
    const plan = gitleaksPlan({
      installed: true,
      baseExists: true,
      base: 'origin/main',
      untracked: [],
    });
    expect(plan.commands[0].args).toContain('--log-opts=origin/main..HEAD');
  });

  it('reprova quando a base não existe, em vez de pular o scan dos commits', () => {
    const plan = gitleaksPlan({ installed: true, baseExists: false, untracked: [] });
    expect(plan.commands).toEqual([]);
    expect(plan.error).toMatch(/git fetch origin develop/);
  });

  it('dá nome a todos os comandos', () => {
    const plan = gitleaksPlan({ installed: true, baseExists: true, untracked: ['a'] });
    for (const command of plan.commands) expect(command.name).toBeTruthy();
  });
});
