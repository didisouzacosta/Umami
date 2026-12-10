// Lógica pura da nova tentativa do upload e do deploy (.github/workflows/cloudflare.yml, UMI-23).
// Testada em startup-retry.test.ts; quem roda o comando é o scripts/with-startup-retry.mjs.
//
// A Cloudflare valida toda versão rodando o escopo global do Worker, com 1 s de CPU de limite. O
// startup daqui fica entre 300 e 450 ms, mas a medição oscila: em 2026-12-10 uma versão idêntica à
// anterior foi recusada com "Script startup exceeded CPU time limit" (código 10021) e passou na
// segunda vez. Recusada, nada é publicado, então repetir é seguro. Só esse erro repete: os outros
// 10021 (SyntaxError, memória) se repetem sempre, e os demais erros não são de oscilação.

/** Tentativas no total: a primeira e uma nova. */
export const MAX_ATTEMPTS = 2;

/** Espera antes da nova tentativa. */
export const RETRY_DELAY_MS = 15_000;

/**
 * Startup acima disso gera aviso (sem reprovar): fica bem abaixo do limite de 1 s e acima da faixa
 * normal (300 a 450 ms antes da UMI-24), para uma dependência que engorde o bundle aparecer no PR.
 */
export const STARTUP_WARNING_MS = 600;

// ESC montado à parte: o Biome não aceita caractere de controle literal numa regex.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
const CPU_LIMIT = /startup exceeded CPU time limit/i;
const CODE_10021 = /\bcode:\s*10021\b/;
const STARTUP_TIME = /Worker Startup Time:\s*(\d+)\s*ms/i;

/** @param {string} output */
function plain(output) {
  return output.replace(ANSI, '');
}

/**
 * A versão foi recusada por estourar a CPU no startup (código 10021 e o texto do erro).
 * @param {string} output
 */
export function isStartupCpuLimit(output) {
  const text = plain(output);
  return CODE_10021.test(text) && CPU_LIMIT.test(text);
}

/**
 * @param {{ attempt: number, code: number | null, output: string }} run
 *   attempt começa em 1; code é o código de saída (null quando o processo morreu por sinal).
 */
export function shouldRetry({ attempt, code, output }) {
  return code !== 0 && attempt < MAX_ATTEMPTS && isStartupCpuLimit(output);
}

/**
 * O tempo de startup que o wrangler informa, ou null.
 * @param {string} output
 */
export function startupTimeMs(output) {
  const match = plain(output).match(STARTUP_TIME);
  return match ? Number(match[1]) : null;
}

/**
 * Linhas do resumo do job quando houve nova tentativa.
 * @param {{ code: number | null, startupMs: number | null }[]} attempts
 */
export function retrySummary(attempts) {
  const lines = attempts.map((attempt, index) => {
    const label = `Tentativa ${index + 1}:`;
    const last = index === attempts.length - 1;
    if (attempt.code === 0) {
      return `- ${label} ok${attempt.startupMs === null ? '' : `, startup ${attempt.startupMs} ms`}`;
    }
    return `- ${label} ${last ? 'falhou' : 'estouro de CPU no startup (código 10021)'}`;
  });
  return [
    '### Nova tentativa por estouro de CPU no startup',
    '',
    'A Cloudflare recusou a versão por estouro de CPU no startup e houve nova tentativa. Se isso',
    'se repetir em até 30 dias, abra a tarefa de medir o startup com o perfil de CPU (UMI-23).',
    '',
    ...lines,
  ].join('\n');
}

/**
 * Aviso de startup alto para o log e o resumo do job, ou null quando está dentro do esperado.
 * @param {number | null} startupMs
 */
export function startupWarning(startupMs) {
  if (startupMs === null || startupMs <= STARTUP_WARNING_MS) return null;
  return `Startup do Worker em ${startupMs} ms, acima do alerta de ${STARTUP_WARNING_MS} ms (o limite da Cloudflare é 1 s). Veja se alguma dependência nova entrou no bundle do servidor (UMI-24).`;
}
