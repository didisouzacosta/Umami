import { describe, expect, it } from 'vitest';
import { DOMAIN_REGEX } from './constants';

describe('DOMAIN_REGEX', () => {
  it.each(['intranet', 'a', 'intranet-2', 'a'.repeat(63)])(
    'accepts single-label hostname %s',
    hostname => {
      expect(DOMAIN_REGEX.test(hostname)).toBe(true);
    },
  );

  // "Adicionar site" (E3.1.3): os casos do quadro e o punycode, que é como um domínio com acento
  // precisa ser digitado.
  it.each([
    'ioga.exemplo.com.br',
    'exemplo.com',
    'xn--estdio-wva.exemplo.com.br',
    'loja.xn--exmplo-hva.com',
  ])('accepts domain %s', domain => {
    expect(DOMAIN_REGEX.test(domain)).toBe(true);
  });

  it.each(['estúdio de ioga', 'estúdio.exemplo.com.br', 'ioga .exemplo.com.br', ' exemplo.com'])(
    'rejects domain with space or accent %j',
    domain => {
      expect(DOMAIN_REGEX.test(domain)).toBe(false);
    },
  );

  it.each(['intranet.example', 'localhost', 'localhost:3000'])(
    'continues to accept %s',
    hostname => {
      expect(DOMAIN_REGEX.test(hostname)).toBe(true);
    },
  );

  it.each([
    '',
    'Intranet',
    'https://intranet',
    'intranet/path',
    'intranet:3000',
    '-intranet',
    'intranet-',
    'intra_net',
    'intra net',
    'a'.repeat(64),
  ])('rejects invalid hostname %j', hostname => {
    expect(DOMAIN_REGEX.test(hostname)).toBe(false);
  });
});
