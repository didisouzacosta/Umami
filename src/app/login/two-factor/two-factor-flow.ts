// Lógica da tela do 2FA (E2.2.2, UMR-188), sem React, para os testes unitários. A função é a de antes:
// partial token lido e apagado, envio do código ou da reserva, erro, bloqueio e fim do bloqueio.
import { messages } from '@/components/messages';
import { PARTIAL_TOKEN_KEY } from '../magic-link-flow';

/** Lê o partial token deixado pelo link mágico e o apaga na hora: recarregar a página volta ao login. */
export function takePartialToken(storage: Pick<Storage, 'getItem' | 'removeItem'>): string | null {
  const token = storage.getItem(PARTIAL_TOKEN_KEY);

  if (!token) {
    return null;
  }

  storage.removeItem(PARTIAL_TOKEN_KEY);

  return token;
}

export type TwoFactorMode = 'code' | 'backup';

/** Parâmetros do `useTwoFactorVerifyMutation`: o código do aplicativo ou o de reserva. */
export function buildVerifyRequest(partialToken: string, mode: TwoFactorMode, value: string) {
  return mode === 'backup' ? { partialToken, backupCode: value } : { partialToken, token: value };
}

export type VerifyErrorResult =
  | { kind: 'locked'; lockedUntil: Date }
  | { kind: 'error'; message: string };

const KNOWN_MESSAGES = new Set(Object.values(messages));

/**
 * Lê o erro do `POST /api/2fa/verify`. Com `lockedUntil` (o 429 do verify ou a tentativa que
 * bloqueia), só o bloqueio; com um código conhecido, a mensagem dele; sem código (como o 429 do
 * limite do Worker), o erro genérico.
 */
export function readVerifyError(error: unknown): VerifyErrorResult {
  const { code, lockedUntil } = (error ?? {}) as { code?: unknown; lockedUntil?: unknown };

  if (typeof lockedUntil === 'string' || typeof lockedUntil === 'number') {
    const date = new Date(lockedUntil);

    if (!Number.isNaN(date.getTime())) {
      return { kind: 'locked', lockedUntil: date };
    }
  }

  const message = typeof code === 'string' ? `message.${code}` : '';

  return { kind: 'error', message: KNOWN_MESSAGES.has(message) ? message : messages.error };
}

/** Hora em que o bloqueio acaba, sem os segundos, no idioma da tela. */
export function formatLockTime(date: Date, locale: string, timeZone?: string) {
  const options: Intl.DateTimeFormatOptions = { timeStyle: 'short', timeZone };

  try {
    return date.toLocaleTimeString(locale, options);
  } catch {
    return date.toLocaleTimeString(undefined, options);
  }
}

export function isLockOver(lockedUntil: Date, now: Date) {
  return now.getTime() >= lockedUntil.getTime();
}

export interface TwoFactorState {
  mode: TwoFactorMode;
  code: string;
  backupCode: string;
  verifying: boolean;
  /** Chave da mensagem de erro, mostrada abaixo do campo. */
  error: string | null;
  lockedUntil: Date | null;
}

export type TwoFactorAction =
  | { type: 'code'; value: string }
  | { type: 'backupCode'; value: string }
  | { type: 'toggle' }
  | { type: 'submit' }
  | { type: 'failure'; result: VerifyErrorResult }
  | { type: 'unlock' };

export const initialTwoFactorState: TwoFactorState = {
  mode: 'code',
  code: '',
  backupCode: '',
  verifying: false,
  error: null,
  lockedUntil: null,
};

export function twoFactorReducer(state: TwoFactorState, action: TwoFactorAction): TwoFactorState {
  switch (action.type) {
    case 'code':
      return { ...state, code: action.value, error: null };
    case 'backupCode':
      return { ...state, backupCode: action.value, error: null };
    case 'toggle':
      // A resposta pendente é do modo atual: o erro dela tem de aparecer no campo certo.
      if (state.verifying) {
        return state;
      }
      return { ...state, mode: state.mode === 'code' ? 'backup' : 'code', error: null };
    case 'submit':
      return { ...state, verifying: true, error: null };
    case 'failure':
      // O código rejeitado sai das caixas, e o foco volta à primeira.
      return action.result.kind === 'locked'
        ? {
            ...state,
            verifying: false,
            code: '',
            error: null,
            lockedUntil: action.result.lockedUntil,
          }
        : { ...state, verifying: false, code: '', error: action.result.message };
    case 'unlock':
      return { ...state, lockedUntil: null };
    default:
      return state;
  }
}

/** "Verificar" e o envio automático: nunca bloqueado ou verificando; o código, só com os 6 dígitos. */
export function canSubmit(state: TwoFactorState) {
  if (state.lockedUntil || state.verifying) {
    return false;
  }

  return state.mode === 'backup' || (state.code.length === 6 && !state.error);
}
