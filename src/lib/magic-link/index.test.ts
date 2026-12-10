import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { MailEnvironment } from '@/lib/mail';
import { consumeMagicLink, MAGIC_LINK_REQUESTED, requestMagicLink } from './index';
import { hashToken } from './token';

// Banco falso em memória: cada operação roda inteira de uma vez, como uma instrução do Postgres.
const db = vi.hoisted(() => {
  interface Row {
    [key: string]: unknown;
  }

  const state = { users: [] as Row[], tokens: [] as Row[], failNext: false };

  function matches(row: Row, where: Row = {}) {
    return Object.entries(where).every(([key, condition]) => {
      const value = row[key];

      if (condition && typeof condition === 'object' && !(condition instanceof Date)) {
        const { gt, gte, lt, lte } = condition as Record<string, Date>;
        const time = (value as Date).getTime();

        return (
          (gt === undefined || time > gt.getTime()) &&
          (gte === undefined || time >= gte.getTime()) &&
          (lt === undefined || time < lt.getTime()) &&
          (lte === undefined || time <= lte.getTime())
        );
      }

      return value instanceof Date && condition instanceof Date
        ? value.getTime() === condition.getTime()
        : value === condition;
    });
  }

  function pick(row: Row | undefined, select?: Record<string, boolean>) {
    if (!row) {
      return null;
    }

    return select
      ? Object.fromEntries(Object.keys(select).map(key => [key, row[key]]))
      : { ...row };
  }

  function guard() {
    if (state.failNext) {
      state.failNext = false;
      throw new Error('database down pessoa@exemplo.com');
    }
  }

  const client = {
    user: {
      findFirst: async ({ where, orderBy, select }: any) => {
        guard();
        const rows = state.users.filter(row => matches(row, where));

        if (orderBy?.createdAt === 'asc') {
          rows.sort((a, b) => (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime());
        }

        return pick(rows[0], select);
      },
    },
    magicLinkToken: {
      count: async ({ where }: any) => {
        guard();
        return state.tokens.filter(row => matches(row, where)).length;
      },
      create: async ({ data }: any) => {
        guard();
        const row = { usedAt: null, createdAt: new Date(), ...data };
        state.tokens.push(row);
        return { ...row };
      },
      updateMany: async ({ where, data }: any) => {
        guard();
        const rows = state.tokens.filter(row => matches(row, where));
        for (const row of rows) {
          Object.assign(row, data);
        }
        return { count: rows.length };
      },
      updateManyAndReturn: async ({ where, data, select }: any) => {
        guard();
        const rows = state.tokens.filter(row => matches(row, where));
        for (const row of rows) {
          Object.assign(row, data);
        }
        return rows.map(row => pick(row, select));
      },
      deleteMany: async ({ where }: any) => {
        guard();
        const before = state.tokens.length;
        state.tokens = state.tokens.filter(row => !matches(row, where));
        return { count: before - state.tokens.length };
      },
    },
  };

  return { state, client };
});

vi.mock('@/lib/prisma', () => ({
  default: {
    client: db.client,
    transaction: vi.fn((fn: (tx: unknown) => unknown) => fn(db.client)),
  },
}));

// As queries da UMI-4.1, sobre o mesmo banco falso.
vi.mock('@/queries/prisma/user', () => ({
  getUserByEmail: vi.fn(async (email: string) => {
    const normalized = email.trim().toLowerCase();
    const row = db.state.users.find(user => user.email === normalized && !user.deletedAt);

    return row ? { id: row.id, username: row.username, role: row.role } : null;
  }),
  updateUserEmail: vi.fn(async (userId: string, email: string) => {
    if (db.state.users.some(user => user.email === email && user.id !== userId)) {
      throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
    }

    const row = db.state.users.find(user => user.id === userId);
    Object.assign(row ?? {}, { email });
    return row;
  }),
}));

const mail = vi.hoisted(() => ({ sendMail: vi.fn() }));

vi.mock('@/lib/mail', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/mail')>()),
  sendMail: mail.sendMail,
}));

const APP_URL = 'https://analytics.exemplo.com';
const ADMIN_EMAIL = 'dono@exemplo.com';
const T0 = new Date('2026-12-09T12:00:00Z');
const MINUTE = 60 * 1000;

function env(vars: Record<string, string> = {}, production = true): MailEnvironment {
  return { bindings: {}, vars: { APP_URL, ...vars }, production };
}

function addUser(user: Record<string, unknown>) {
  db.state.users.push({
    role: 'user',
    email: null,
    deletedAt: null,
    twoFactorRequired: false,
    createdAt: T0,
    ...user,
  });
}

function userById(userId: string) {
  const user = db.state.users.find(({ id }) => id === userId);

  if (!user) {
    throw new Error(`no user ${userId}`);
  }

  return user;
}

function sentMessages() {
  return mail.sendMail.mock.calls.map(([message]) => message);
}

function lastToken(): string {
  const message = sentMessages().at(-1);
  const match = message?.text.match(/[?&]token=([A-Za-z0-9_-]{43})/);

  if (!match) {
    throw new Error('no link sent');
  }

  return match[1];
}

function advance(minutes: number) {
  vi.setSystemTime(new Date(Date.now() + minutes * MINUTE));
}

let consoleCalls: () => string;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(T0);
  db.state.users = [];
  db.state.tokens = [];
  db.state.failNext = false;
  mail.sendMail.mockReset();
  mail.sendMail.mockResolvedValue({ ok: true });

  const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map(level =>
    vi.spyOn(console, level).mockImplementation(() => {}),
  );
  consoleCalls = () => JSON.stringify(spies.flatMap(spy => spy.mock.calls));

  addUser({ id: 'u-ana', username: 'ana', email: 'ana@exemplo.com', role: 'user' });
});

afterEach(() => {
  // Nada de e-mail, token ou link em log, em nenhum cenário.
  const logged = consoleCalls();
  expect(logged).not.toContain('@exemplo.com');
  expect(logged).not.toContain('token=');
  for (const message of sentMessages()) {
    expect(logged).not.toContain(lastTokenOf(message.text));
  }

  vi.useRealTimers();
  vi.restoreAllMocks();
});

function lastTokenOf(text: string) {
  return text.match(/token=([A-Za-z0-9_-]{43})/)?.[1] ?? 'no-token';
}

describe('requestMagicLink', () => {
  test('envia pela porta sendMail um link de uso único para o e-mail gravado', async () => {
    await expect(requestMagicLink('ana@exemplo.com', 'en-US', env())).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    expect(mail.sendMail).toHaveBeenCalledTimes(1);
    const [message, environment] = mail.sendMail.mock.calls[0];
    expect(message.to).toBe('ana@exemplo.com');
    expect(message.tag).toBe('magic-link');
    expect(message.subject).toBeTruthy();
    expect(message.text).toContain(`${APP_URL}/login/magic-link?token=`);
    expect(message.html).toContain(`${APP_URL}/login/magic-link?token=`);
    expect(environment).toEqual(env());
  });

  test('guarda só o hash do token, com validade de 15 minutos', async () => {
    await requestMagicLink('ana@exemplo.com', 'en-US', env());
    const token = lastToken();

    expect(db.state.tokens).toHaveLength(1);
    const [row] = db.state.tokens;
    expect(row).toMatchObject({ userId: 'u-ana', tokenHash: hashToken(token), usedAt: null });
    expect((row.expiresAt as Date).getTime()).toBe(T0.getTime() + 15 * MINUTE);
    expect(JSON.stringify(db.state.tokens)).not.toContain(token);
  });

  test('manda para o e-mail gravado, nunca para o texto digitado', async () => {
    await requestMagicLink('  ANA@Exemplo.COM ', 'en-US', env());

    expect(sentMessages().map(({ to }) => to)).toEqual(['ana@exemplo.com']);
  });

  test('e-mail inexistente: mesmo resultado, sem token e sem envio', async () => {
    await expect(requestMagicLink('ninguem@exemplo.com', 'en-US', env())).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('e-mail de usuário apagado: sem token e sem envio', async () => {
    addUser({ id: 'u-ex', username: 'ex', email: 'ex@exemplo.com', deletedAt: T0 });

    await requestMagicLink('ex@exemplo.com', 'en-US', env());

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('e-mail malformado ou longo demais: mesmo resultado, sem tocar no banco', async () => {
    for (const email of [
      '',
      'sem-arroba',
      'a@b.com\r\nBcc: x@y.com',
      `${'a'.repeat(250)}@exemplo.com`,
    ]) {
      await expect(requestMagicLink(email, 'en-US', env())).resolves.toEqual(MAGIC_LINK_REQUESTED);
    }

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('um pedido novo invalida os links anteriores', async () => {
    await requestMagicLink('ana@exemplo.com', 'en-US', env());
    const first = lastToken();
    advance(1);
    await requestMagicLink('ana@exemplo.com', 'en-US', env());
    const second = lastToken();

    expect(first).not.toBe(second);
    await expect(consumeMagicLink(first, env())).resolves.toBeNull();
    await expect(consumeMagicLink(second, env())).resolves.toMatchObject({ id: 'u-ana' });
  });

  test('limite de 3 links por e-mail a cada 15 minutos, com o mesmo resultado', async () => {
    for (let i = 0; i < 3; i++) {
      await requestMagicLink('ana@exemplo.com', 'en-US', env());
      advance(1);
    }
    const lastAllowed = lastToken();

    await expect(requestMagicLink('ana@exemplo.com', 'en-US', env())).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    expect(mail.sendMail).toHaveBeenCalledTimes(3);
    expect(db.state.tokens).toHaveLength(3);
    // O pedido recusado não invalida o último link enviado.
    await expect(consumeMagicLink(lastAllowed, env())).resolves.toMatchObject({ id: 'u-ana' });
  });

  test('o limite libera quando o pedido mais antigo sai da janela de 15 minutos', async () => {
    for (let i = 0; i < 3; i++) {
      await requestMagicLink('ana@exemplo.com', 'en-US', env());
    }

    advance(15);
    await requestMagicLink('ana@exemplo.com', 'en-US', env());

    expect(mail.sendMail).toHaveBeenCalledTimes(4);
  });

  test('o limite é por e-mail: outro usuário não é afetado', async () => {
    addUser({ id: 'u-bia', username: 'bia', email: 'bia@exemplo.com' });

    for (let i = 0; i < 4; i++) {
      await requestMagicLink('ana@exemplo.com', 'en-US', env());
    }
    await requestMagicLink('bia@exemplo.com', 'en-US', env());

    expect(sentMessages().map(({ to }) => to)).toEqual([
      'ana@exemplo.com',
      'ana@exemplo.com',
      'ana@exemplo.com',
      'bia@exemplo.com',
    ]);
  });

  test('apaga os tokens que já saíram da janela, sem afetar a contagem', async () => {
    await requestMagicLink('ana@exemplo.com', 'en-US', env());
    advance(16);
    await requestMagicLink('ana@exemplo.com', 'en-US', env());

    expect(db.state.tokens).toHaveLength(1);
    expect(db.state.tokens[0].tokenHash).toBe(hashToken(lastToken()));
  });

  test('APP_URL ausente em produção: nada é criado nem enviado, com o mesmo resultado', async () => {
    const production = { bindings: {}, vars: {}, production: true };

    await expect(requestMagicLink('ana@exemplo.com', 'en-US', production)).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
    expect(consoleCalls()).toContain('APP_URL');
  });

  test('fora de produção, sem APP_URL, o link aponta para o servidor local', async () => {
    await requestMagicLink('ana@exemplo.com', 'en-US', {
      bindings: {},
      vars: {},
      production: false,
    });

    expect(sentMessages()[0].text).toContain('http://localhost:3000/login/magic-link?token=');
  });

  test('usa os textos do idioma da tela, com inglês como reserva', async () => {
    await requestMagicLink('ana@exemplo.com', 'pt-BR', env());
    await requestMagicLink('ana@exemplo.com', 'xx-XX', env());
    await requestMagicLink('ana@exemplo.com', undefined, env());
    const [ptBR, unknown, missing] = sentMessages();

    expect(ptBR.subject).not.toBe(unknown.subject);
    expect(unknown.subject).toBe(missing.subject);
    expect(missing.subject).toMatch(/sign-in link/i);
  });

  test('falha no banco ou no envio: mesmo resultado, sem lançar e sem dado pessoal no log', async () => {
    db.state.failNext = true;
    await expect(requestMagicLink('ana@exemplo.com', 'en-US', env())).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    mail.sendMail.mockResolvedValueOnce({ ok: false, code: 'not_configured' });
    await expect(requestMagicLink('ana@exemplo.com', 'en-US', env())).resolves.toEqual(
      MAGIC_LINK_REQUESTED,
    );

    expect(consoleCalls()).toContain('not_configured');
  });
});

describe('consumeMagicLink', () => {
  async function issue(email = 'ana@exemplo.com') {
    await requestMagicLink(email, 'en-US', env());
    return lastToken();
  }

  test('devolve o usuário e marca o token como usado', async () => {
    const token = await issue();

    await expect(consumeMagicLink(token, env())).resolves.toEqual({
      id: 'u-ana',
      username: 'ana',
      role: 'user',
      email: 'ana@exemplo.com',
      createdAt: T0,
      twoFactorRequired: false,
    });
    expect(db.state.tokens[0].usedAt).toEqual(T0);
  });

  test('uso único: o segundo consumo falha', async () => {
    const token = await issue();

    await consumeMagicLink(token, env());

    await expect(consumeMagicLink(token, env())).resolves.toBeNull();
  });

  test('corrida: de dois consumos ao mesmo tempo, só um vence', async () => {
    const token = await issue();

    const results = await Promise.all([
      consumeMagicLink(token, env()),
      consumeMagicLink(token, env()),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
  });

  test('expira em 15 minutos', async () => {
    const token = await issue();

    advance(15);

    await expect(consumeMagicLink(token, env())).resolves.toBeNull();
    expect(db.state.tokens[0].usedAt).toBeNull();
  });

  test('vale até o fim dos 15 minutos', async () => {
    const token = await issue();

    advance(14.9);

    await expect(consumeMagicLink(token, env())).resolves.toMatchObject({ id: 'u-ana' });
  });

  test('token malformado ou desconhecido: null, sem lançar', async () => {
    await issue();

    for (const token of ['', 'curto', 'x'.repeat(43), undefined as unknown as string]) {
      await expect(consumeMagicLink(token, env())).resolves.toBeNull();
    }
  });

  test('usuário apagado depois do pedido: null', async () => {
    const token = await issue();
    db.state.users[0].deletedAt = new Date();

    await expect(consumeMagicLink(token, env())).resolves.toBeNull();
  });
});

describe('primeiro acesso pelo ADMIN_EMAIL', () => {
  const vars = { ADMIN_EMAIL };

  beforeEach(() => {
    addUser({ id: 'u-old', username: 'velho', role: 'user', createdAt: new Date('2020-01-01') });
    addUser({
      id: 'u-gone',
      username: 'apagado',
      role: 'admin',
      createdAt: new Date('2021-01-01'),
      deletedAt: new Date('2022-01-01'),
    });
    addUser({ id: 'u-admin', username: 'admin', role: 'admin', createdAt: new Date('2023-01-01') });
    addUser({
      id: 'u-admin2',
      username: 'outro',
      role: 'admin',
      createdAt: new Date('2024-01-01'),
    });
  });

  test('enquanto ninguém tem o e-mail, o link vai para o ADMIN_EMAIL e entra como o admin mais antigo', async () => {
    await requestMagicLink(' Dono@Exemplo.com ', 'en-US', env(vars));

    expect(sentMessages().map(({ to }) => to)).toEqual([ADMIN_EMAIL]);
    expect(db.state.tokens.map(({ userId }) => userId)).toEqual(['u-admin']);

    await expect(consumeMagicLink(lastToken(), env(vars))).resolves.toMatchObject({
      id: 'u-admin',
      role: 'admin',
      email: ADMIN_EMAIL,
    });
    expect(db.state.users.find(({ id }) => id === 'u-admin')?.email).toBe(ADMIN_EMAIL);
  });

  test('depois de gravado, o ADMIN_EMAIL segue o caminho normal', async () => {
    await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));
    await consumeMagicLink(lastToken(), env(vars));
    advance(1);

    await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));

    await expect(consumeMagicLink(lastToken(), env(vars))).resolves.toMatchObject({
      id: 'u-admin',
      email: ADMIN_EMAIL,
    });
  });

  test('o primeiro acesso também respeita o limite de 3 a cada 15 minutos', async () => {
    for (let i = 0; i < 4; i++) {
      await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));
    }

    expect(mail.sendMail).toHaveBeenCalledTimes(3);
  });

  test('sem ADMIN_EMAIL configurado, o e-mail é só mais um inexistente', async () => {
    await requestMagicLink(ADMIN_EMAIL, 'en-US', env());

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('não toma o lugar de um admin mais antigo que já tem outro e-mail', async () => {
    userById('u-admin').email = 'admin@exemplo.com';

    await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));

    expect(db.state.tokens).toHaveLength(0);
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('ADMIN_EMAIL inválido é ignorado', async () => {
    await requestMagicLink('nada', 'en-US', env({ ADMIN_EMAIL: 'nada' }));

    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  test('se o ADMIN_EMAIL sai da configuração antes do consumo, o link não entra', async () => {
    await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));

    await expect(consumeMagicLink(lastToken(), env())).resolves.toBeNull();
    expect(db.state.users.find(({ id }) => id === 'u-admin')?.email).toBeNull();
  });

  test('se outro usuário recebeu o e-mail antes do consumo, o link não entra', async () => {
    await requestMagicLink(ADMIN_EMAIL, 'en-US', env(vars));
    userById('u-admin2').email = ADMIN_EMAIL;

    await expect(consumeMagicLink(lastToken(), env(vars))).resolves.toBeNull();
    expect(db.state.users.find(({ id }) => id === 'u-admin')?.email).toBeNull();
  });
});
