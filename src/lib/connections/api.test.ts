// Página API das Conexões (UMI-36): a lógica que a tela mostra, sem renderizar a tela.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { readSource } from '@/test/css-rules';
import { API_KEY_BLOCKED_PATHS } from '../api-key';
import { API_KEY_BLOCKED_PATHS as BLOCKED_FROM_PATHS } from '../api-key-paths';
import {
  API_COMMON_ROUTES,
  CURL_RESPONSE_EXAMPLE,
  getApiBaseUrl,
  getAuthHeaderExample,
  getBlockedRoutes,
  getCurlExample,
} from './api';

describe('getApiBaseUrl', () => {
  test('sem basePath: a origem mais /api', () => {
    expect(getApiBaseUrl('https://analytics.exemplo.com.br')).toBe(
      'https://analytics.exemplo.com.br/api',
    );
  });

  test('com basePath', () => {
    expect(getApiBaseUrl('https://exemplo.com.br', '/umami')).toBe(
      'https://exemplo.com.br/umami/api',
    );
  });

  test('sem barra dobrada quando a origem ou o basePath terminam em barra', () => {
    expect(getApiBaseUrl('https://exemplo.com.br/')).toBe('https://exemplo.com.br/api');
    expect(getApiBaseUrl('https://exemplo.com.br/', '/umami/')).toBe(
      'https://exemplo.com.br/umami/api',
    );
    expect(getApiBaseUrl('https://exemplo.com.br', 'umami')).toBe(
      'https://exemplo.com.br/umami/api',
    );
  });
});

describe('getAuthHeaderExample', () => {
  test('o cabeçalho Authorization com a chave de exemplo', () => {
    expect(getAuthHeaderExample()).toBe('Authorization: Bearer umami_…');
  });
});

describe('getCurlExample', () => {
  const curl = getCurlExample('https://analytics.exemplo.com.br/api');

  test('pede /websites na URL base', () => {
    expect(curl.split('\n')[0]).toBe('curl https://analytics.exemplo.com.br/api/websites \\');
  });

  test('manda a chave e os dois cabeçalhos do service token do Access', () => {
    expect(curl).toBe(
      [
        'curl https://analytics.exemplo.com.br/api/websites \\',
        '  -H "Authorization: Bearer umami_…" \\',
        '  -H "CF-Access-Client-Id: <id>" \\',
        '  -H "CF-Access-Client-Secret: <secret>"',
      ].join('\n'),
    );
  });
});

describe('CURL_RESPONSE_EXAMPLE', () => {
  test('é o JSON paginado de /api/websites, sem dado real', () => {
    expect(JSON.parse(CURL_RESPONSE_EXAMPLE)).toEqual({
      data: [
        {
          id: 'a1b2c3d4-0000-4000-8000-000000000000',
          name: 'Exemplo',
          domain: 'exemplo.com.br',
        },
      ],
      count: 1,
      page: 1,
      pageSize: 20,
    });
  });
});

describe('getBlockedRoutes', () => {
  test('é a própria lista que o servidor usa para recusar a chave, nunca uma cópia', () => {
    expect(getBlockedRoutes()).toBe(API_KEY_BLOCKED_PATHS);
    expect(getBlockedRoutes()).toBe(BLOCKED_FROM_PATHS);
  });
});

describe('api-key-paths', () => {
  test('não importa nada: pode ir para o navegador', () => {
    const source = readSource('src/lib/api-key-paths.ts');

    expect(source).not.toBe('');
    expect(source).not.toMatch(/\bimport\b|\brequire\s*\(/);
  });

  test('api-key.ts reexporta a mesma lista', () => {
    expect(API_KEY_BLOCKED_PATHS).toBe(BLOCKED_FROM_PATHS);
  });
});

describe('API_COMMON_ROUTES', () => {
  test('as sete rotas do layout, na ordem', () => {
    expect(API_COMMON_ROUTES.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'GET /api/websites',
      'GET /api/websites/{websiteId}/stats',
      'GET /api/websites/{websiteId}/pageviews',
      'GET /api/websites/{websiteId}/metrics',
      'GET /api/websites/{websiteId}/events/series',
      'GET /api/realtime/{websiteId}',
      'POST /api/send',
    ]);
  });

  test.each(API_COMMON_ROUTES)('$method $path existe e exporta o método', ({ method, path }) => {
    const file = join('src/app', path.replace(/\{(\w+)\}/g, '[$1]'), 'route.ts');

    expect(existsSync(join(process.cwd(), file)), file).toBe(true);
    expect(readSource(file)).toMatch(
      new RegExp(`export\\s+(?:async\\s+function|const)\\s+${method}\\b`),
    );
  });

  test('cada rota tem uma descrição no i18n', () => {
    for (const route of API_COMMON_ROUTES) {
      expect(route.description).toMatch(/^connectionsApi\.route-/);
    }
  });
});
