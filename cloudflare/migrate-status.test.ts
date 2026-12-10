import { describe, expect, it } from 'vitest';
import { parseMigrateStatus, summaryMarkdown } from './migrate-status.mjs';

// Saídas do `prisma migrate status` (Prisma 7), como o CLI as escreve.
const HEADER = `Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "umami", schema "public" at "db.exemplo.internal:5432"

12 migrations found in prisma/migrations
`;

const UP_TO_DATE = `${HEADER}

Database schema is up to date!
`;

const PENDING = `${HEADER}Following migrations have not yet been applied:
20261201000000_add_magic_link
20261205000000_add_two_factor

To apply migrations in development run prisma migrate dev.
To apply migrations in production run prisma migrate deploy.
`;

const ONE_PENDING = `${HEADER}Following migration have not yet been applied:
20261205000000_add_two_factor

To apply migrations in development run prisma migrate dev.
`;

const DIVERGED_STDERR = `Your local migration history and the migrations table from your database are different:

The last common migration is: 20261101000000_init

The migration have not yet been applied:
20261205000000_add_two_factor

The migration from the database are not found locally in prisma/migrations:
20261204000000_hotfix`;

const FAILED_STDERR = `Following migration have failed:
20261205000000_add_two_factor

During development if the failed migration(s) have not been deployed to a production database you can then fix the migration(s) and run prisma migrate dev.`;

const NOT_MANAGED_STDERR = `The current database is not managed by Prisma Migrate.

Read more about how to baseline an existing production database:
https://pris.ly/d/migrate-baseline`;

const UNREACHABLE_STDERR = `Error: P1001: Can't reach database server at \`db.exemplo.internal:5432\`

Please make sure your database server is running at \`db.exemplo.internal:5432\`.`;

describe('parseMigrateStatus', () => {
  it('banco em dia: aprovado, sem pendências', () => {
    expect(parseMigrateStatus({ code: 0, stdout: UP_TO_DATE, stderr: '' })).toEqual({
      ok: true,
      pending: [],
    });
  });

  it('migrações pendentes não reprovam, mesmo com o código 1 do Prisma', () => {
    expect(parseMigrateStatus({ code: 1, stdout: PENDING, stderr: '' })).toEqual({
      ok: true,
      pending: ['20261201000000_add_magic_link', '20261205000000_add_two_factor'],
    });
  });

  it('lê a forma no singular de uma única pendência', () => {
    expect(parseMigrateStatus({ code: 1, stdout: ONE_PENDING, stderr: '' })).toEqual({
      ok: true,
      pending: ['20261205000000_add_two_factor'],
    });
  });

  it('ignora as cores ANSI da saída', () => {
    const colored = PENDING.replace(
      '20261201000000_add_magic_link',
      '\u001b[1m20261201000000_add_magic_link\u001b[22m',
    );
    expect(parseMigrateStatus({ code: 1, stdout: colored, stderr: '' }).pending).toEqual([
      '20261201000000_add_magic_link',
      '20261205000000_add_two_factor',
    ]);
  });

  it('histórico divergente reprova', () => {
    const result = parseMigrateStatus({ code: 1, stdout: HEADER, stderr: DIVERGED_STDERR });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/diverge/);
  });

  it('migração com falha no banco reprova e diz qual', () => {
    const result = parseMigrateStatus({ code: 1, stdout: HEADER, stderr: FAILED_STDERR });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('20261205000000_add_two_factor');
  });

  it('banco fora do Prisma Migrate reprova', () => {
    const result = parseMigrateStatus({ code: 1, stdout: HEADER, stderr: NOT_MANAGED_STDERR });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/não é gerenciado/);
  });

  it('erro de conexão reprova com o código do Prisma, sem repetir o endereço do banco', () => {
    const result = parseMigrateStatus({ code: 1, stdout: '', stderr: UNREACHABLE_STDERR });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('P1001');
    expect(result.error).not.toContain('db.exemplo.internal');
  });

  it('saída desconhecida reprova', () => {
    const result = parseMigrateStatus({ code: 1, stdout: 'algo novo', stderr: '' });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('código 1');
  });

  it('"em dia" com código diferente de zero não passa', () => {
    expect(parseMigrateStatus({ code: 1, stdout: UP_TO_DATE, stderr: '' }).ok).toBe(false);
  });

  it('processo que nem rodou (código nulo) reprova', () => {
    const result = parseMigrateStatus({ code: null, stdout: '', stderr: '' });
    expect(result.ok).toBe(false);
  });

  it('pendência com código zero é saída inesperada e reprova', () => {
    expect(parseMigrateStatus({ code: 0, stdout: PENDING, stderr: '' }).ok).toBe(false);
  });
});

describe('summaryMarkdown', () => {
  it('sem pendências escreve "nenhuma"', () => {
    expect(summaryMarkdown({ ok: true, pending: [] })).toBe('### Migrações pendentes\n\nnenhuma\n');
  });

  it('lista as pendências em código', () => {
    expect(summaryMarkdown({ ok: true, pending: ['20261201000000_a', '20261205000000_b'] })).toBe(
      '### Migrações pendentes\n\n- `20261201000000_a`\n- `20261205000000_b`\n',
    );
  });

  it('em erro, escreve o motivo', () => {
    expect(summaryMarkdown({ ok: false, error: 'Erro do Prisma P1001.' })).toBe(
      '### Migrações pendentes\n\n**Não foi possível ler o status:** Erro do Prisma P1001.\n',
    );
  });

  it('tira crases dos nomes para não quebrar o Markdown', () => {
    expect(summaryMarkdown({ ok: true, pending: ['20261201000000_`x`'] })).toBe(
      '### Migrações pendentes\n\n- `20261201000000_x`\n',
    );
  });
});
