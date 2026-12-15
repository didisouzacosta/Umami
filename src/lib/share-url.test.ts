// A URL de um link de compartilhamento (E3.4.1): a mesma regra na lista e no formulário.
import { describe, expect, it } from 'vitest';
import { getShareDisplayUrl, getShareUrl } from './share-url';

const ORIGIN = 'https://analytics.exemplo.com.br';

describe('getShareUrl', () => {
  it('fora do Cloud, sem BASE_PATH: {origin}/share/{slug}', () => {
    expect(getShareUrl('abc123', { origin: ORIGIN })).toBe(`${ORIGIN}/share/abc123`);
    expect(getShareUrl('abc123', { origin: ORIGIN, basePath: '' })).toBe(
      `${ORIGIN}/share/abc123`,
    );
  });

  it('fora do Cloud, com BASE_PATH: {origin}{basePath}/share/{slug}', () => {
    expect(getShareUrl('abc123', { origin: ORIGIN, basePath: '/umami' })).toBe(
      `${ORIGIN}/umami/share/abc123`,
    );
  });

  it('no Cloud: {cloudUrl}/share/{slug}, sem a origem nem o BASE_PATH', () => {
    expect(
      getShareUrl('abc123', {
        cloudMode: true,
        cloudUrl: 'https://cloud.umami.is',
        origin: ORIGIN,
        basePath: '/umami',
      }),
    ).toBe('https://cloud.umami.is/share/abc123');
  });

  it('sem origem (no servidor), só o caminho', () => {
    expect(getShareUrl('abc123', {})).toBe('/share/abc123');
  });
});

describe('getShareDisplayUrl', () => {
  it('tira o https:// e mantém o caminho', () => {
    expect(getShareDisplayUrl(`${ORIGIN}/share/abc123`)).toBe(
      'analytics.exemplo.com.br/share/abc123',
    );
  });

  it('tira o http://, em qualquer caixa', () => {
    expect(getShareDisplayUrl('http://localhost:3000/umami/share/abc123')).toBe(
      'localhost:3000/umami/share/abc123',
    );
    expect(getShareDisplayUrl('HTTPS://exemplo.com/share/x')).toBe('exemplo.com/share/x');
  });

  it('não mexe no que não começa com o protocolo', () => {
    expect(getShareDisplayUrl('/share/abc123')).toBe('/share/abc123');
    expect(getShareDisplayUrl('exemplo.com/https://x')).toBe('exemplo.com/https://x');
  });
});
