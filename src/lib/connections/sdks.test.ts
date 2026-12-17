// O snippet do cartão "Site" não tem gerador próprio: sai do `getTrackingCode`, cujos testes
// (`src/lib/tracking-code.test.ts`) já cobrem o primeiro nome do `TRACKER_SCRIPT_NAME` e o `BASE_PATH`.
import { describe, expect, it } from 'vitest';
import { getHostUrl, getKotlinExample, getNodeExample, getSendUrl, getSwiftExample } from './sdks';

const ID = 'a1b2c3d4-0000-4000-8000-000000000000';
const ORIGIN = 'https://analytics.exemplo.com.br';
const SEND_URL = `${ORIGIN}/api/send`;

describe('getHostUrl', () => {
  it('sem BASE_PATH, é a origem', () => {
    expect(getHostUrl(ORIGIN)).toBe(ORIGIN);
  });

  it('com BASE_PATH, a origem seguida do caminho', () => {
    expect(getHostUrl(ORIGIN, '/analytics')).toBe(`${ORIGIN}/analytics`);
  });

  it('nunca termina em barra', () => {
    expect(getHostUrl(`${ORIGIN}/`)).toBe(ORIGIN);
    expect(getHostUrl(ORIGIN, '/analytics/')).toBe(`${ORIGIN}/analytics`);
  });
});

describe('getSendUrl', () => {
  it('é o /api/send do host', () => {
    expect(getSendUrl(ORIGIN)).toBe(SEND_URL);
    expect(getSendUrl(`${ORIGIN}/analytics`)).toBe(`${ORIGIN}/analytics/api/send`);
  });
});

describe('getNodeExample', () => {
  it('inicia o @umami/node com o websiteId e o hostUrl passados', () => {
    const code = getNodeExample({ websiteId: ID, hostUrl: `${ORIGIN}/analytics` });

    expect(code).toContain("import umami from '@umami/node';");
    expect(code).toContain(`websiteId: '${ID}'`);
    expect(code).toContain(`hostUrl: '${ORIGIN}/analytics'`);
    expect(code).toContain('await umami.track(');
  });
});

describe.each([
  ['Swift', getSwiftExample],
  ['Kotlin', getKotlinExample],
])('exemplo em %s', (_name, getExample) => {
  const example = () => getExample({ sendUrl: SEND_URL, websiteId: ID });

  it('manda para a sendUrl, com o websiteId', () => {
    const code = example();
    expect(code).toContain(`"${SEND_URL}"`);
    expect(code).toContain(`"${ID}"`);
  });

  it('manda POST com User-Agent e Content-Type: application/json', () => {
    const code = example();
    expect(code).toContain('"POST"');
    expect(code).toMatch(/"User-Agent"/);
    expect(code).toMatch(/"application\/json".*"Content-Type"|"Content-Type".*"application\/json"/);
  });

  it('o corpo é um evento com o payload do site', () => {
    const code = example();
    expect(code).toMatch(/"type"\W+"event"/);
    expect(code).toMatch(/"website"\W+"a1b2c3d4/);
    expect(code).toMatch(/"language"/);
  });
});

describe('getKotlinExample', () => {
  const example = () => getKotlinExample({ sendUrl: SEND_URL, websiteId: ID });

  it('sem biblioteca externa, fora da thread principal', () => {
    const code = example();
    expect(code).toContain('HttpURLConnection');
    expect(code).toMatch(/\bthread \{/);
    expect(code).not.toMatch(/okhttp|retrofit|ktor/i);
  });

  it('usa o User-Agent do WebView e o idioma do aparelho', () => {
    const code = example();
    expect(code).toContain('WebSettings.getDefaultUserAgent(context)');
    expect(code).toContain('Locale.getDefault().toLanguageTag()');
  });
});

describe('getSwiftExample', () => {
  it('envia com URLSession e o idioma do aparelho', () => {
    const code = getSwiftExample({ sendUrl: SEND_URL, websiteId: ID });

    expect(code).toContain('URLSession.shared.data(for: request)');
    expect(code).toContain('Locale.current.identifier');
  });
});
