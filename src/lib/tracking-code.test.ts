import { describe, expect, it } from 'vitest';
import { COPIED_DURATION, getCopyButton, getTrackingCode } from './tracking-code';

const ID = '00000000-0000-0000-0000-000000000000';
const ORIGIN = 'https://analytics.exemplo.com.br';
const code = (src: string) => `<script defer src="${src}" data-website-id="${ID}"></script>`;

describe('getTrackingCode', () => {
  it('sem nome configurado, usa o script.js no endereço da janela', () => {
    expect(getTrackingCode({ websiteId: ID, origin: ORIGIN })).toBe(code(`${ORIGIN}/script.js`));
  });

  it('nome vazio ou só com espaços também cai no script.js', () => {
    for (const trackerScriptName of ['', '  ', ' , outro.js']) {
      expect(getTrackingCode({ websiteId: ID, origin: ORIGIN, trackerScriptName })).toBe(
        code(`${ORIGIN}/script.js`),
      );
    }
  });

  it('com uma lista no TRACKER_SCRIPT_NAME, pega o primeiro nome, sem espaços', () => {
    expect(
      getTrackingCode({ websiteId: ID, origin: ORIGIN, trackerScriptName: ' umami.js , a.js' }),
    ).toBe(code(`${ORIGIN}/umami.js`));
  });

  it('nome que começa com http é a URL inteira, sem host nem BASE_PATH', () => {
    const url = 'https://cdn.exemplo.com/u.js';
    expect(
      getTrackingCode({
        websiteId: ID,
        origin: ORIGIN,
        basePath: '/analytics',
        hostUrl: 'https://outro.exemplo.com',
        cloudMode: true,
        cloudUrl: 'https://cloud.umami.is',
        trackerScriptName: `${url}, b.js`,
      }),
    ).toBe(code(url));
  });

  it('põe o BASE_PATH entre o host e o script', () => {
    expect(getTrackingCode({ websiteId: ID, origin: ORIGIN, basePath: '/analytics' })).toBe(
      code(`${ORIGIN}/analytics/script.js`),
    );
  });

  it('hostUrl vence o endereço da janela', () => {
    expect(
      getTrackingCode({ websiteId: ID, origin: ORIGIN, hostUrl: 'https://outro.exemplo.com' }),
    ).toBe(code('https://outro.exemplo.com/script.js'));
  });

  it('sem host nenhum, o caminho fica relativo', () => {
    expect(getTrackingCode({ websiteId: ID, basePath: '/a' })).toBe(code('/a/script.js'));
  });

  it('no cloudMode, usa o cloudUrl e ignora host e BASE_PATH', () => {
    expect(
      getTrackingCode({
        websiteId: ID,
        origin: ORIGIN,
        hostUrl: 'https://outro.exemplo.com',
        basePath: '/analytics',
        cloudMode: true,
        cloudUrl: 'https://cloud.umami.is',
        trackerScriptName: 'umami.js',
      }),
    ).toBe(code('https://cloud.umami.is/umami.js'));
  });
});

describe('botão copiar', () => {
  const texts = { copy: 'Copiar', copied: 'Copiado' };

  it('parado: "Copiar", sem ícone', () => {
    expect(getCopyButton(false, texts)).toEqual({ label: 'Copiar', showCheck: false });
  });

  it('depois de copiar: "Copiado" com o check', () => {
    expect(getCopyButton(true, texts)).toEqual({ label: 'Copiado', showCheck: true });
  });

  it('volta depois de 2 s', () => {
    expect(COPIED_DURATION).toBe(2000);
  });
});
