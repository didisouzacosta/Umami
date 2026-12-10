import { describe, expect, test } from 'vitest';
import { buildMagicLinkUrl, resolveAppUrl } from './app-url';

const TOKEN = 'a'.repeat(43);

describe('resolveAppUrl', () => {
  test('usa a APP_URL configurada, sem barra no fim', () => {
    expect(resolveAppUrl({ APP_URL: 'https://analytics.exemplo.com/' }, true)?.href).toBe(
      'https://analytics.exemplo.com/',
    );
    expect(resolveAppUrl({ APP_URL: ' https://exemplo.com/umami/ ' }, true)?.href).toBe(
      'https://exemplo.com/umami',
    );
  });

  test('em produção, sem APP_URL, não há URL (nada é enviado)', () => {
    expect(resolveAppUrl({}, true)).toBeNull();
    expect(resolveAppUrl({ APP_URL: '  ' }, true)).toBeNull();
  });

  test('em produção, recusa APP_URL inválida, sem https ou com credenciais, consulta ou fragmento', () => {
    for (const APP_URL of [
      'analytics.exemplo.com',
      'http://analytics.exemplo.com',
      'ftp://analytics.exemplo.com',
      'javascript:alert(1)',
      'https://usuario:senha@analytics.exemplo.com',
      'https://analytics.exemplo.com/?a=1',
      'https://analytics.exemplo.com/#a',
    ]) {
      expect(resolveAppUrl({ APP_URL }, true)).toBeNull();
    }
  });

  test('em produção, aceita http só para a própria máquina', () => {
    expect(resolveAppUrl({ APP_URL: 'http://localhost:3000' }, true)?.href).toBe(
      'http://localhost:3000/',
    );
    expect(resolveAppUrl({ APP_URL: 'http://127.0.0.1:3000' }, true)?.href).toBe(
      'http://127.0.0.1:3000/',
    );
  });

  test('fora de produção, sem APP_URL, usa o servidor local (nunca o host do pedido)', () => {
    expect(resolveAppUrl({}, false)?.href).toBe('http://localhost:3000/');
    expect(resolveAppUrl({ PORT: '3001' }, false)?.href).toBe('http://localhost:3001/');
    expect(resolveAppUrl({ APP_URL: 'http://umami.test' }, false)?.href).toBe('http://umami.test/');
  });
});

describe('buildMagicLinkUrl', () => {
  test('monta o link a partir da APP_URL, respeitando o caminho base', () => {
    expect(buildMagicLinkUrl(new URL('https://analytics.exemplo.com/'), TOKEN)).toBe(
      `https://analytics.exemplo.com/login/magic-link?token=${TOKEN}`,
    );
    expect(buildMagicLinkUrl(new URL('https://exemplo.com/umami'), TOKEN)).toBe(
      `https://exemplo.com/umami/login/magic-link?token=${TOKEN}`,
    );
  });
});
