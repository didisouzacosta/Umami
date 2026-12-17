// Página API das Conexões (UMI-36): o que a tela mostra, sem React, para os testes.
import { API_KEY_BLOCKED_PATHS } from '@/lib/api-key-paths';

/** A chave de exemplo: a página não tem a chave de ninguém. */
const API_KEY_EXAMPLE = 'umami_…';

const trimSlashes = (value: string) => value.replace(/^\/+|\/+$/g, '');

/** `${origin}${basePath}/api`, sem barra dobrada. */
export function getApiBaseUrl(origin: string, basePath = '') {
  const path = trimSlashes(basePath);

  return `${origin.replace(/\/+$/, '')}${path ? `/${path}` : ''}/api`;
}

export function getAuthHeaderExample() {
  return `Authorization: Bearer ${API_KEY_EXAMPLE}`;
}

/**
 * O primeiro pedido. O `/api` fica atrás do Cloudflare Access (UMI-30, decisão 4): fora do
 * navegador, o pedido leva também um service token do Access, com os valores a preencher.
 */
export function getCurlExample(apiBaseUrl: string) {
  return [
    `curl ${apiBaseUrl}/websites \\`,
    `  -H "${getAuthHeaderExample()}" \\`,
    '  -H "CF-Access-Client-Id: <id>" \\',
    '  -H "CF-Access-Client-Secret: <secret>"',
  ].join('\n');
}

export const CURL_RESPONSE_EXAMPLE = JSON.stringify(
  {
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
  },
  null,
  2,
);

/** As rotas que recusam a chave de API: a mesma lista que o servidor usa. */
export function getBlockedRoutes() {
  return API_KEY_BLOCKED_PATHS;
}

export interface ApiRoute {
  method: 'GET' | 'POST';
  path: string;
  /** Chave do i18n com a descrição. */
  description: string;
}

export const API_COMMON_ROUTES: ApiRoute[] = [
  { method: 'GET', path: '/api/websites', description: 'connectionsApi.route-websites' },
  {
    method: 'GET',
    path: '/api/websites/{websiteId}/stats',
    description: 'connectionsApi.route-stats',
  },
  {
    method: 'GET',
    path: '/api/websites/{websiteId}/pageviews',
    description: 'connectionsApi.route-pageviews',
  },
  {
    method: 'GET',
    path: '/api/websites/{websiteId}/metrics',
    description: 'connectionsApi.route-metrics',
  },
  {
    method: 'GET',
    path: '/api/websites/{websiteId}/events/series',
    description: 'connectionsApi.route-events-series',
  },
  {
    method: 'GET',
    path: '/api/realtime/{websiteId}',
    description: 'connectionsApi.route-realtime',
  },
  { method: 'POST', path: '/api/send', description: 'connectionsApi.route-send' },
];
