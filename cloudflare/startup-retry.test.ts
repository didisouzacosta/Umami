import { describe, expect, it } from 'vitest';
import {
  isStartupCpuLimit,
  MAX_ATTEMPTS,
  retrySummary,
  STARTUP_WARNING_MS,
  shouldRetry,
  startupTimeMs,
  startupWarning,
} from './startup-retry.mjs';

const ESC = String.fromCharCode(27);

// Saída do wrangler quando a validação recusa a versão pelo startup (execução 48540889432).
const CPU_LIMIT = `Total Upload: 15045.69 KiB / gzip: 3688.92 KiB
ERROR Wrangler versions upload command failed:
${ESC}[31m✘ ${ESC}[41;31m[${ESC}[41;97mERROR${ESC}[41;31m]${ESC}[0m ${ESC}[1mYour Worker failed validation because it exceeded startup limits.${ESC}[0m

  A request to the Cloudflare API (/accounts/***/workers/scripts/umami/versions) failed.
   - Error: Script startup exceeded CPU time limit.
   [code: 10021]
`;

const MEMORY_LIMIT = `A request to the Cloudflare API (/accounts/***/workers/scripts/umami/versions) failed.
   - Error: Script startup exceeded memory limits.
   [code: 10021]
`;

const SYNTAX_ERROR = `A request to the Cloudflare API (/accounts/***/workers/scripts/umami) failed.
  Uncaught SyntaxError: Unexpected token '}'
   [code: 10021]
`;

const AUTH_ERROR = `A request to the Cloudflare API (/accounts/***/workers/scripts/umami/versions) failed.
  Authentication error [code: 10000]
`;

const SUCCESS = `Total Upload: 15045.69 KiB / gzip: 3688.91 KiB
Worker Startup Time: 347 ms
Uploaded umami (12.34 sec)
`;

describe('isStartupCpuLimit', () => {
  it('reconhece o estouro de CPU no startup, mesmo com cores ANSI', () => {
    expect(isStartupCpuLimit(CPU_LIMIT)).toBe(true);
  });

  it('não confunde com os outros erros 10021 nem com outros códigos', () => {
    expect(isStartupCpuLimit(MEMORY_LIMIT)).toBe(false);
    expect(isStartupCpuLimit(SYNTAX_ERROR)).toBe(false);
    expect(isStartupCpuLimit(AUTH_ERROR)).toBe(false);
    expect(isStartupCpuLimit(SUCCESS)).toBe(false);
  });

  it('exige o código 10021 junto com o texto', () => {
    expect(isStartupCpuLimit('Error: Script startup exceeded CPU time limit.')).toBe(false);
  });
});

describe('shouldRetry', () => {
  it('repete uma vez quando a primeira tentativa estoura a CPU no startup', () => {
    expect(shouldRetry({ attempt: 1, code: 1, output: CPU_LIMIT })).toBe(true);
  });

  it('para no limite de tentativas', () => {
    expect(MAX_ATTEMPTS).toBe(2);
    expect(shouldRetry({ attempt: 2, code: 1, output: CPU_LIMIT })).toBe(false);
  });

  it('não repete sucesso nem outros erros', () => {
    expect(shouldRetry({ attempt: 1, code: 0, output: SUCCESS })).toBe(false);
    expect(shouldRetry({ attempt: 1, code: 1, output: MEMORY_LIMIT })).toBe(false);
    expect(shouldRetry({ attempt: 1, code: 1, output: SYNTAX_ERROR })).toBe(false);
    expect(shouldRetry({ attempt: 1, code: 1, output: AUTH_ERROR })).toBe(false);
  });

  it('não repete quando o processo morreu por sinal (código nulo) sem o erro de startup', () => {
    expect(shouldRetry({ attempt: 1, code: null, output: '' })).toBe(false);
  });
});

describe('startupTimeMs', () => {
  it('lê o tempo de startup informado pelo wrangler', () => {
    expect(startupTimeMs(SUCCESS)).toBe(347);
    expect(startupTimeMs(`${ESC}[2mWorker Startup Time: 440 ms${ESC}[0m`)).toBe(440);
  });

  it('devolve null quando o wrangler não informou', () => {
    expect(startupTimeMs(CPU_LIMIT)).toBeNull();
  });
});

describe('retrySummary', () => {
  it('descreve as tentativas com o startup de cada uma', () => {
    const text = retrySummary([
      { code: 1, startupMs: null },
      { code: 0, startupMs: 440 },
    ]);
    expect(text).toContain('nova tentativa');
    expect(text).toContain('Tentativa 1: estouro de CPU no startup');
    expect(text).toContain('Tentativa 2: ok, startup 440 ms');
  });

  it('marca a falha final', () => {
    const text = retrySummary([
      { code: 1, startupMs: null },
      { code: 1, startupMs: null },
    ]);
    expect(text).toContain('Tentativa 2: falhou');
  });
});

describe('startupWarning', () => {
  it('avisa acima de 600 ms, com o tempo e o limite', () => {
    expect(STARTUP_WARNING_MS).toBe(600);
    const text = startupWarning(601);
    expect(text).toContain('601 ms');
    expect(text).toContain('600 ms');
    expect(text).toContain('UMI-24');
  });

  it('não avisa até 600 ms nem sem tempo informado', () => {
    expect(startupWarning(600)).toBeNull();
    expect(startupWarning(347)).toBeNull();
    expect(startupWarning(null)).toBeNull();
  });
});
