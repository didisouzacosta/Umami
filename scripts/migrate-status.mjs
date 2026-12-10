// Passo de migrações do "Ensaio de deploy" (.github/workflows/cloudflare.yml): roda o
// `prisma migrate status` contra o banco de produção, só lendo, e escreve as migrações pendentes no
// resumo do job ($GITHUB_STEP_SUMMARY). Pendência não reprova; erro de conexão ou de leitura, sim.
// A leitura da saída fica em cloudflare/migrate-status.mjs.
//
// Usa DIRECT_DATABASE_URL (a mesma URL das migrações do deploy). A saída do Prisma é capturada e
// nunca impressa: ela traz o endereço do banco, e os logs do repositório são públicos.
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseMigrateStatus, summaryMarkdown } from '../cloudflare/migrate-status.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const url = process.env.DIRECT_DATABASE_URL;

let result;
if (!url) {
  result = { ok: false, error: 'DIRECT_DATABASE_URL não definida.' };
} else {
  const prisma = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
  const run = spawnSync(process.execPath, [prisma, 'migrate', 'status'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 120_000,
    env: { ...process.env, DATABASE_URL: url, NO_COLOR: '1' },
  });
  result = run.error
    ? { ok: false, error: `O prisma migrate status não rodou (${run.error.code ?? 'erro'}).` }
    : parseMigrateStatus({ code: run.status, stdout: run.stdout, stderr: run.stderr });
}

const summary = summaryMarkdown(result);
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);

if (!result.ok) {
  console.log(`::error::${result.error}`);
  process.exit(1);
}
