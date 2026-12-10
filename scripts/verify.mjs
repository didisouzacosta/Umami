// `pnpm verify`: a conferência local antes de todo PR (a develop não tem CI).
// Roda os passos do job "Testes e build" do CI (do install com lockfile congelado ao build) e, por
// fim, o Gitleaks; para no primeiro erro.
// A lógica (passos, ordem, decisão do Gitleaks, intervalo) fica em cloudflare/verify-steps.mjs.
//
// Gitleaks: sem o binário no PATH, só avisa e segue. Com ele, escaneia os commits
// origin/develop..HEAD (outra base: VERIFY_BASE=origin/main pnpm verify), as mudanças staged e
// não staged (`gitleaks git --pre-commit`) e cada arquivo novo não rastreado (`gitleaks dir`).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  CI_ENV,
  DEFAULT_BASE,
  gitleaksPlan,
  parseFileList,
  pnpmCommand,
  verifySteps,
} from '../cloudflare/verify-steps.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const env = { ...process.env, ...CI_ENV };

function run({ name, label, cmd, args }) {
  console.log(`\n[verify] ▶ ${name}\n[verify]   ${label ?? [cmd, ...args].join(' ')}`);
  const result = spawnSync(cmd, args, { cwd: root, env, stdio: 'inherit' });
  if (result.status !== 0) {
    const reason = result.error ? result.error.message : `saiu com código ${result.status}`;
    console.error(`\n[verify] ✖ ${name} falhou (${reason}).`);
    process.exit(result.status || 1);
  }
}

function capture(cmd, args) {
  const result = spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
  return { ok: result.status === 0, stdout: result.stdout ?? '' };
}

for (const step of verifySteps(pnpmCommand(process.env, process.execPath))) run(step);

const base = process.env.VERIFY_BASE || DEFAULT_BASE;
const installed = capture('gitleaks', ['version']).ok;
const plan = gitleaksPlan({
  installed,
  base,
  baseExists:
    installed && capture('git', ['rev-parse', '--verify', '--quiet', `${base}^{commit}`]).ok,
  untracked: installed
    ? parseFileList(capture('git', ['ls-files', '-z', '--others', '--exclude-standard']).stdout)
    : [],
});

if (plan.error) {
  console.error(`\n[verify] ✖ ${plan.error}`);
  process.exit(1);
}
if (plan.warning) console.warn(`\n[verify] ⚠ ${plan.warning}`);
for (const command of plan.commands) run(command);

console.log('\n[verify] ✔ tudo certo.');
