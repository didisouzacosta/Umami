// /sso (E2.3.1): só redireciona para caminho da mesma origem; fecha o open redirect herdado do upstream.
import { describe, expect, it } from 'vitest';
import { isSafeRedirectUrl } from './sso-redirect';

const ORIGIN = 'https://analytics.example.com';

describe('isSafeRedirectUrl', () => {
  it.each(['/', '/websites', '/teams/t1/websites?x=1', '/websites/1#top'])(
    'aceita o caminho relativo %j',
    url => {
      expect(isSafeRedirectUrl(url, ORIGIN)).toBe(true);
    },
  );

  it.each([
    ['URL protocolo-relativa', '//evil.com'],
    ['barra invertida depois da barra', '/\\evil.com'],
    ['barra invertida e t literais', '/\\t/evil.com'],
    ['barra invertida e n literais', '/\\n/evil.com'],
    ['tab entre as barras', '/\t/evil.com'],
    ['quebra de linha entre as barras', '/\n/evil.com'],
    ['retorno de carro entre as barras', '/\r/evil.com'],
    ['caractere nulo', '/\u0000/evil.com'],
    ['DEL', '/\u007f/evil.com'],
    ['espaço', '/ /evil.com'],
    ['espaço no fim', '/websites '],
    ['URL absoluta', 'https://evil.com'],
    ['javascript:', 'javascript:alert(1)'],
    ['data:', 'data:text/html,<script>alert(1)</script>'],
    ['host sem barra', 'evil.com'],
    ['dois-pontos no caminho', '/a:b'],
    ['segmento .. que normaliza para //', '/..//evil.com'],
    ['segmento . que normaliza para //', '/.//evil.com'],
    ['segmento a/.. que normaliza para //', '/a/..//evil.com'],
    ['.. codificado que normaliza para //', '/%2e%2e//evil.com'],
    ['vazio', ''],
    ['null', null],
    ['undefined', undefined],
  ])('recusa %s', (_, url) => {
    expect(isSafeRedirectUrl(url, ORIGIN)).toBe(false);
  });

  it('recusa quando a origem não é uma URL válida', () => {
    expect(isSafeRedirectUrl('/websites', 'not a url')).toBe(false);
  });
});
