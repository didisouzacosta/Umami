// Roda o upload ou o deploy do Worker e repete uma vez quando a Cloudflare recusa a versão por
// estouro de CPU no startup (código 10021), que oscila mesmo com o mesmo código (UMI-23). A decisão
// fica em cloudflare/startup-retry.mjs. Uso, no workflow:
//
//   node scripts/with-startup-retry.mjs -- pnpm exec opennextjs-cloudflare deploy --config ...
//
// A saída do comando vai para o log em tempo real, como antes; uma cópia do fim dela fica em
// memória só para a decisão. Na nova tentativa sai um aviso (::warning::) e uma linha no resumo do
// job ($GITHUB_STEP_SUMMARY), só com códigos e tempos de startup. Startup acima de 600 ms também
// gera aviso, sem reprovar (UMI-24).
import { spawn } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  RETRY_DELAY_MS,
  retrySummary,
  shouldRetry,
  startupTimeMs,
  startupWarning,
} from '../cloudflare/startup-retry.mjs';

// O erro de validação aparece no fim da saída; o começo (upload dos assets) pode ser longo.
const TAIL_BYTES = 256 * 1024;

const separator = process.argv.indexOf('--');
const [command, ...args] = separator === -1 ? [] : process.argv.slice(separator + 1);

if (!command) {
  console.error('Uso: node scripts/with-startup-retry.mjs -- <comando> [argumentos...]');
  process.exit(2);
}

/** @returns {Promise<{ code: number | null, output: string }>} */
function run() {
  return new Promise(resolve => {
    let output = '';
    const keep = chunk => {
      output = (output + chunk.toString()).slice(-TAIL_BYTES);
    };
    const child = spawn(command, args, { stdio: ['inherit', 'pipe', 'pipe'] });
    child.stdout.on('data', chunk => {
      process.stdout.write(chunk);
      keep(chunk);
    });
    child.stderr.on('data', chunk => {
      process.stderr.write(chunk);
      keep(chunk);
    });
    child.on('error', error => {
      console.error(`[startup-retry] o comando não rodou (${error.code ?? error.message}).`);
      resolve({ code: 1, output });
    });
    child.on('close', code => resolve({ code, output }));
  });
}

const attempts = [];
for (let attempt = 1; ; attempt++) {
  const { code, output } = await run();
  attempts.push({ code, startupMs: startupTimeMs(output) });

  if (!shouldRetry({ attempt, code, output })) break;

  console.log(
    `::warning::A Cloudflare recusou a versão por estouro de CPU no startup (código 10021). Nova tentativa em ${RETRY_DELAY_MS / 1000} s.`,
  );
  await sleep(RETRY_DELAY_MS);
}

if (attempts.length > 1 && process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${retrySummary(attempts)}\n`);
}

// Startup alto avisa sem reprovar (UMI-24): o limite é 1 s, mas a folga some aos poucos.
const last = attempts.at(-1);
const warning = last.code === 0 ? startupWarning(last.startupMs) : null;
if (warning) {
  console.log(`::warning::${warning}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Startup alto\n\n${warning}\n`);
  }
}

process.exit(last.code ?? 1);
