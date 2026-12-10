// Lógica pura do passo de migrações do "Ensaio de deploy" (.github/workflows/cloudflare.yml): lê a
// saída do `prisma migrate status` e monta o resumo do job. Testada em migrate-status.test.ts; quem
// roda o Prisma é o scripts/migrate-status.mjs.
//
// O Prisma sai com código 1 tanto com migrações pendentes quanto com erro, então a decisão vem do
// texto. Só dois casos aprovam: banco em dia e migrações pendentes (a promoção as aplica). Qualquer
// outra saída reprova. A saída crua nunca vai para o log nem para o resumo: o repositório é público
// e o Prisma escreve o endereço do banco nela.

// ESC montado à parte: o Biome não aceita caractere de controle literal numa regex.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
const UP_TO_DATE = 'Database schema is up to date!';
const PENDING = /^Following migrations? have not yet been applied:$/;
const DIVERGED =
  'Your local migration history and the migrations table from your database are different';
const FAILED = /^Following migrations? have failed:$/;
const NOT_MANAGED = 'The current database is not managed by Prisma Migrate.';
const PRISMA_ERROR = /\b(P\d{4})\b/;

/**
 * Os nomes listados logo abaixo do cabeçalho, até a primeira linha em branco.
 * @param {string[]} lines
 * @param {RegExp} header
 */
function namesAfter(lines, header) {
  const start = lines.findIndex(line => header.test(line));
  if (start === -1) return null;
  const names = [];
  for (const line of lines.slice(start + 1)) {
    if (!line) break;
    names.push(line);
  }
  return names;
}

/**
 * @param {{ code: number | null, stdout?: string, stderr?: string }} run
 * @returns {{ ok: true, pending: string[] } | { ok: false, error: string }}
 */
export function parseMigrateStatus({ code, stdout = '', stderr = '' }) {
  const text = `${stdout}\n${stderr}`.replace(ANSI, '');
  const lines = text.split(/\r?\n/).map(line => line.trim());

  if (text.includes(DIVERGED)) {
    return {
      ok: false,
      error: 'O histórico de migrações do banco diverge do repositório (prisma/migrations).',
    };
  }

  const failed = namesAfter(lines, FAILED);
  if (failed) {
    return { ok: false, error: `Há migrações com falha no banco: ${failed.join(', ')}.` };
  }

  if (text.includes(NOT_MANAGED)) {
    return { ok: false, error: 'O banco não é gerenciado pelo Prisma Migrate.' };
  }

  const pending = namesAfter(lines, PENDING);
  if (code === 1 && pending?.length) return { ok: true, pending };

  if (code === 0 && !pending && text.includes(UP_TO_DATE)) return { ok: true, pending: [] };

  const prismaCode = text.match(PRISMA_ERROR)?.[1];
  if (prismaCode) {
    return { ok: false, error: `Erro do Prisma ${prismaCode} ao ler o status das migrações.` };
  }

  return {
    ok: false,
    error: `Saída inesperada do prisma migrate status (código ${code ?? 'nenhum'}).`,
  };
}

/**
 * O trecho do $GITHUB_STEP_SUMMARY.
 * @param {{ ok: boolean, pending?: string[], error?: string }} result
 */
export function summaryMarkdown(result) {
  const title = '### Migrações pendentes\n\n';
  if (!result.ok) return `${title}**Não foi possível ler o status:** ${result.error}\n`;
  if (!result.pending?.length) return `${title}nenhuma\n`;
  return `${title}${result.pending.map(name => `- \`${name.replaceAll('`', '')}\``).join('\n')}\n`;
}
