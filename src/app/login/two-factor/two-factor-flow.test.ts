// Lógica da tela do 2FA (E2.2.2, UMR-188), sem React. A função é a mesma de antes: só o visual muda.
import { describe, expect, test, vi } from 'vitest';
import { PARTIAL_TOKEN_KEY } from '../magic-link-flow';
import {
  buildVerifyRequest,
  canSubmit,
  formatLockTime,
  initialTwoFactorState,
  isLockOver,
  readVerifyError,
  type TwoFactorState,
  takePartialToken,
  twoFactorReducer,
} from './two-factor-flow';

function fakeStorage(value: string | null) {
  return { getItem: vi.fn(() => value), removeItem: vi.fn() };
}

const LOCKED_UNTIL = '2026-12-15T14:32:47.000Z';

describe('takePartialToken', () => {
  test('lê o partial token e o apaga na hora', () => {
    const storage = fakeStorage('partial-abc');

    expect(takePartialToken(storage)).toBe('partial-abc');
    expect(storage.getItem).toHaveBeenCalledWith(PARTIAL_TOKEN_KEY);
    expect(storage.removeItem).toHaveBeenCalledWith(PARTIAL_TOKEN_KEY);
  });

  test('sem token (recarregou a página), devolve null e não mexe no storage', () => {
    const storage = fakeStorage(null);

    expect(takePartialToken(storage)).toBeNull();
    expect(storage.removeItem).not.toHaveBeenCalled();
  });

  test('token vazio conta como ausente', () => {
    expect(takePartialToken(fakeStorage(''))).toBeNull();
  });
});

describe('buildVerifyRequest', () => {
  test('código do aplicativo vai em token', () => {
    expect(buildVerifyRequest('partial', 'code', '482913')).toEqual({
      partialToken: 'partial',
      token: '482913',
    });
  });

  test('código de reserva vai em backupCode, como foi digitado', () => {
    expect(buildVerifyRequest('partial', 'backup', 'abcd-1234')).toEqual({
      partialToken: 'partial',
      backupCode: 'abcd-1234',
    });
  });
});

describe('readVerifyError', () => {
  test('código da API vira a mensagem dele', () => {
    expect(readVerifyError({ code: 'two-factor-error-invalid-code', status: 400 })).toEqual({
      kind: 'error',
      message: 'message.two-factor-error-invalid-code',
    });
    expect(readVerifyError({ code: 'two-factor-error-invalid-backup-code', status: 400 })).toEqual({
      kind: 'error',
      message: 'message.two-factor-error-invalid-backup-code',
    });
  });

  test('sem código, como o 429 do limite do Worker, vira o erro genérico', () => {
    expect(readVerifyError({ status: 429, message: 'Too Many Requests' })).toEqual({
      kind: 'error',
      message: 'message.error',
    });
  });

  test('código que não é uma mensagem conhecida também vira o erro genérico', () => {
    expect(readVerifyError({ code: 'whatever', status: 400 })).toEqual({
      kind: 'error',
      message: 'message.error',
    });
    expect(readVerifyError(undefined)).toEqual({ kind: 'error', message: 'message.error' });
  });

  test('com lockedUntil (429 do verify ou a quinta tentativa errada), bloqueia sem erro', () => {
    expect(
      readVerifyError({
        code: 'two-factor-error-too-many-attempts',
        status: 429,
        lockedUntil: LOCKED_UNTIL,
      }),
    ).toEqual({ kind: 'locked', lockedUntil: new Date(LOCKED_UNTIL) });
    expect(
      readVerifyError({
        code: 'two-factor-error-invalid-code',
        status: 400,
        lockedUntil: LOCKED_UNTIL,
      }),
    ).toEqual({ kind: 'locked', lockedUntil: new Date(LOCKED_UNTIL) });
  });

  test('lockedUntil inválido é ignorado', () => {
    expect(readVerifyError({ code: 'two-factor-error-invalid-code', lockedUntil: 'nope' })).toEqual(
      { kind: 'error', message: 'message.two-factor-error-invalid-code' },
    );
  });
});

describe('formatLockTime', () => {
  test('hora em que o bloqueio acaba, sem os segundos, no idioma da tela', () => {
    const date = new Date(LOCKED_UNTIL);

    expect(formatLockTime(date, 'pt-BR', 'UTC')).toBe('14:32');
    expect(formatLockTime(date, 'en-US', 'UTC')).toMatch(/^2:32\sPM$/);
  });

  test('hora curta do próprio idioma: de manhã, 09:05 em pt-BR', () => {
    const morning = new Date('2026-12-15T09:05:30.000Z');

    expect(formatLockTime(morning, 'pt-BR', 'UTC')).toBe('09:05');
    expect(formatLockTime(morning, 'en-US', 'UTC')).toMatch(/^9:05\sAM$/);
  });

  test('idioma inválido cai no padrão, sem quebrar a tela', () => {
    expect(formatLockTime(new Date(LOCKED_UNTIL), 'not a locale!', 'UTC')).not.toMatch(/:47/);
  });
});

describe('isLockOver', () => {
  const until = new Date(LOCKED_UNTIL);

  test('antes da hora, continua bloqueado', () => {
    expect(isLockOver(until, new Date('2026-12-15T14:32:46.000Z'))).toBe(false);
  });

  test('na hora ou depois, acabou', () => {
    expect(isLockOver(until, until)).toBe(true);
    expect(isLockOver(until, new Date('2026-12-15T14:40:00.000Z'))).toBe(true);
  });
});

describe('twoFactorReducer', () => {
  const state = (patch: Partial<TwoFactorState> = {}): TwoFactorState => ({
    ...initialTwoFactorState,
    ...patch,
  });

  test('começa no código do aplicativo, sem erro e sem bloqueio', () => {
    expect(initialTwoFactorState).toEqual({
      mode: 'code',
      code: '',
      backupCode: '',
      verifying: false,
      error: null,
      lockedUntil: null,
    });
  });

  test('digitar guarda o código e apaga o erro', () => {
    const next = twoFactorReducer(state({ error: 'message.error' }), { type: 'code', value: '4' });
    expect(next).toMatchObject({ code: '4', error: null });
  });

  test('digitar a reserva guarda o valor e apaga o erro', () => {
    const next = twoFactorReducer(state({ mode: 'backup', error: 'message.error' }), {
      type: 'backupCode',
      value: 'abcd',
    });
    expect(next).toMatchObject({ backupCode: 'abcd', error: null });
  });

  test('trocar entre código e reserva alterna o modo e apaga o erro', () => {
    const backup = twoFactorReducer(state({ error: 'message.error' }), { type: 'toggle' });
    expect(backup).toMatchObject({ mode: 'backup', error: null });
    expect(twoFactorReducer(backup, { type: 'toggle' })).toMatchObject({ mode: 'code' });
  });

  test('não troca de modo enquanto verifica', () => {
    const verifying = state({ verifying: true });
    expect(twoFactorReducer(verifying, { type: 'toggle' })).toBe(verifying);
  });

  test('enviar passa a verificar e apaga o erro', () => {
    const next = twoFactorReducer(state({ code: '482913', error: 'message.error' }), {
      type: 'submit',
    });
    expect(next).toMatchObject({ verifying: true, error: null, code: '482913' });
  });

  test('erro limpa as caixas e mostra a mensagem', () => {
    const next = twoFactorReducer(state({ code: '482913', verifying: true }), {
      type: 'failure',
      result: { kind: 'error', message: 'message.two-factor-error-invalid-code' },
    });
    expect(next).toMatchObject({
      verifying: false,
      code: '',
      error: 'message.two-factor-error-invalid-code',
      lockedUntil: null,
    });
  });

  test('bloqueio guarda a hora, sem erro junto', () => {
    const until = new Date(LOCKED_UNTIL);
    const next = twoFactorReducer(state({ code: '482913', verifying: true }), {
      type: 'failure',
      result: { kind: 'locked', lockedUntil: until },
    });
    expect(next).toMatchObject({ verifying: false, code: '', error: null, lockedUntil: until });
  });

  test('fim do bloqueio libera a tela', () => {
    const next = twoFactorReducer(state({ lockedUntil: new Date(LOCKED_UNTIL) }), {
      type: 'unlock',
    });
    expect(next.lockedUntil).toBeNull();
  });
});

describe('canSubmit', () => {
  const state = (patch: Partial<TwoFactorState> = {}): TwoFactorState => ({
    ...initialTwoFactorState,
    ...patch,
  });

  test('código: só com os 6 dígitos e sem erro', () => {
    expect(canSubmit(state({ code: '48' }))).toBe(false);
    expect(canSubmit(state({ code: '482913' }))).toBe(true);
    expect(canSubmit(state({ code: '482913', error: 'message.error' }))).toBe(false);
  });

  test('reserva: sempre, como antes', () => {
    expect(canSubmit(state({ mode: 'backup' }))).toBe(true);
    expect(canSubmit(state({ mode: 'backup', backupCode: 'abcd' }))).toBe(true);
  });

  test('nunca enquanto verifica ou bloqueado', () => {
    expect(canSubmit(state({ code: '482913', verifying: true }))).toBe(false);
    expect(canSubmit(state({ code: '482913', lockedUntil: new Date(LOCKED_UNTIL) }))).toBe(false);
    expect(canSubmit(state({ mode: 'backup', lockedUntil: new Date(LOCKED_UNTIL) }))).toBe(false);
  });
});
