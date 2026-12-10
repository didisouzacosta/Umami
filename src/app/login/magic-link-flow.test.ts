import { describe, expect, test, vi } from 'vitest';
import {
  buildMagicLinkRequest,
  completeSignIn,
  initialMagicLinkState,
  magicLinkReducer,
  PARTIAL_TOKEN_KEY,
  readVerifyResponse,
  takeTokenFromUrl,
} from './magic-link-flow';

function fakeWindow(href: string) {
  const url = new URL(href);

  return {
    location: { search: url.search, pathname: url.pathname },
    history: { state: { key: 'next' }, replaceState: vi.fn() },
  };
}

describe('buildMagicLinkRequest', () => {
  test('sends the trimmed email and the current locale', () => {
    expect(buildMagicLinkRequest('  voce@exemplo.com ', 'pt-BR')).toEqual({
      email: 'voce@exemplo.com',
      locale: 'pt-BR',
    });
  });

  test('leaves the locale out when there is none', () => {
    expect(buildMagicLinkRequest('voce@exemplo.com', '')).toEqual({ email: 'voce@exemplo.com' });
  });
});

describe('takeTokenFromUrl', () => {
  test('returns the token and removes the query and fragment from the URL', () => {
    const win = fakeWindow('https://example.com/login/magic-link?token=abc_-123&x=1#top');

    expect(takeTokenFromUrl(win)).toBe('abc_-123');
    expect(win.history.replaceState).toHaveBeenCalledWith({ key: 'next' }, '', '/login/magic-link');
  });

  test('keeps a base path in the cleaned URL', () => {
    const win = fakeWindow('https://example.com/analytics/login/magic-link?token=abc');

    takeTokenFromUrl(win);

    expect(win.history.replaceState).toHaveBeenCalledWith(
      { key: 'next' },
      '',
      '/analytics/login/magic-link',
    );
  });

  test('returns null without a token', () => {
    const win = fakeWindow('https://example.com/login/magic-link');

    expect(takeTokenFromUrl(win)).toBeNull();
    expect(win.history.replaceState).not.toHaveBeenCalled();
  });

  test('returns null for an empty token and still cleans the URL', () => {
    const win = fakeWindow('https://example.com/login/magic-link?token=');

    expect(takeTokenFromUrl(win)).toBeNull();
    expect(win.history.replaceState).toHaveBeenCalledWith({ key: 'next' }, '', '/login/magic-link');
  });
});

describe('readVerifyResponse', () => {
  test('sends a two-factor user on with the partial token', () => {
    expect(readVerifyResponse({ requiresTwoFactor: true, partialToken: 'partial' })).toEqual({
      kind: 'two-factor',
      partialToken: 'partial',
    });
  });

  test('opens the session with the token and user', () => {
    const user = { id: 'u1', username: 'admin' };

    expect(readVerifyResponse({ token: 'jwt', user })).toEqual({
      kind: 'session',
      token: 'jwt',
      user,
    });
  });

  test('rejects a response with neither', () => {
    expect(() => readVerifyResponse({})).toThrow();
    expect(() => readVerifyResponse({ requiresTwoFactor: true })).toThrow();
    expect(() => readVerifyResponse(undefined)).toThrow();
  });
});

describe('completeSignIn', () => {
  function deps(returnUrl: string | null = null) {
    return {
      push: vi.fn(),
      setAuthToken: vi.fn(),
      setUser: vi.fn(),
      consumeReturnUrl: vi.fn(() => returnUrl),
      storage: { setItem: vi.fn() },
    };
  }

  test('stores the partial token and goes to the two-factor page', () => {
    const d = deps();

    completeSignIn({ kind: 'two-factor', partialToken: 'partial' }, d);

    expect(d.storage.setItem).toHaveBeenCalledWith(PARTIAL_TOKEN_KEY, 'partial');
    expect(PARTIAL_TOKEN_KEY).toBe('umami.partial-token');
    expect(d.push).toHaveBeenCalledWith('/login/two-factor');
    expect(d.setAuthToken).not.toHaveBeenCalled();
    expect(d.consumeReturnUrl).not.toHaveBeenCalled();
  });

  test('saves the session and returns to the origin URL', () => {
    const d = deps('/websites/abc');
    const user = { id: 'u1' };

    completeSignIn({ kind: 'session', token: 'jwt', user }, d);

    expect(d.setAuthToken).toHaveBeenCalledWith('jwt');
    expect(d.setUser).toHaveBeenCalledWith(user);
    expect(d.push).toHaveBeenCalledWith('/websites/abc');
    expect(d.storage.setItem).not.toHaveBeenCalled();
  });

  test('goes home without an origin URL', () => {
    const d = deps(null);

    completeSignIn({ kind: 'session', token: 'jwt', user: {} }, d);

    expect(d.push).toHaveBeenCalledWith('/');
  });
});

describe('magicLinkReducer', () => {
  test('starts waiting for the token', () => {
    expect(initialMagicLinkState).toEqual({ status: 'loading', token: null });
  });

  test('is ready with a token and invalid without one', () => {
    expect(magicLinkReducer(initialMagicLinkState, { type: 'token', token: 'abc' })).toEqual({
      status: 'ready',
      token: 'abc',
    });
    expect(magicLinkReducer(initialMagicLinkState, { type: 'token', token: null })).toEqual({
      status: 'invalid',
      token: null,
    });
  });

  test('ignores a second token read', () => {
    const ready = { status: 'ready', token: 'abc' } as const;

    expect(magicLinkReducer(ready, { type: 'token', token: null })).toBe(ready);
  });

  test('sends only from ready or error, with a token', () => {
    expect(magicLinkReducer({ status: 'ready', token: 'abc' }, { type: 'submit' })).toEqual({
      status: 'sending',
      token: 'abc',
    });
    expect(magicLinkReducer({ status: 'error', token: 'abc' }, { type: 'submit' })).toEqual({
      status: 'sending',
      token: 'abc',
    });

    const invalid = { status: 'invalid', token: null } as const;
    expect(magicLinkReducer(invalid, { type: 'submit' })).toBe(invalid);

    const sending = { status: 'sending', token: 'abc' } as const;
    expect(magicLinkReducer(sending, { type: 'submit' })).toBe(sending);
  });

  test('a rejected token (400 or 401) is invalid and forgotten', () => {
    const sending = { status: 'sending', token: 'abc' } as const;

    expect(
      magicLinkReducer(sending, {
        type: 'failure',
        error: { status: 401, code: 'magic-link-invalid' },
      }),
    ).toEqual({ status: 'invalid', token: null });
    expect(magicLinkReducer(sending, { type: 'failure', error: { status: 400 } })).toEqual({
      status: 'invalid',
      token: null,
    });
  });

  test('any other failure keeps the token to try again', () => {
    const sending = { status: 'sending', token: 'abc' } as const;

    for (const error of [{ status: 429 }, { status: 500 }, new TypeError('Failed to fetch'), {}]) {
      expect(magicLinkReducer(sending, { type: 'failure', error })).toEqual({
        status: 'error',
        token: 'abc',
      });
    }
  });
});
