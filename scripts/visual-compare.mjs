#!/usr/bin/env node
// Comparação visual local (fora do CI) das telas com o layout aprovado em design/. Cada tela ×
// largura × tema precisa de 95% ou mais de pixels iguais. Suítes:
//   - magic-link: login, Magic Link (E2.1), 2FA (E2.2) e a tela de carregamento (E2.3), contra a L6
//     em design/l6-autenticacao/ (escala 2);
//   - usuarios: usuários, perfil e segurança sem senha (UMI-4.6), em design/umi-4-6-usuarios/;
//   - dois-fatores: configurar o 2FA e os códigos de reserva (E1.3), recortando o painel do modal: o
//     exigido contra a prancha da L5.3 e o opcional contra a L11.1;
//   - sites: a lista de sites, em tabela (E3.1.1) e em cartões (E3.1.2), e o modal "Adicionar site"
//     (E3.1.3), contra a L7.1, e a moldura das configurações do site (E3.2.1), os cartões "Dados do
//     site" e "Código de rastreamento" (E3.2.2), o cartão "Mapas de calor" (E3.3.1), o cartão "Zona
//     de perigo" (E3.5.1) e o cartão "Compartilhar" com a linha de link (E3.4.1), contra a L7.2 e a
//     L7.3, os diálogos de transferir, redefinir e excluir (E3.5.2) e os do link, formulário e
//     exclusão (E3.4.2), contra a L7.3,
//     em design/l7-sites/ (escala 2);
//   - painel: o cabeçalho do painel do site (E4.1.1), no share do Tempo real, contra a L8 em
//     design/l8-painel-do-site/ (escala 2);
//   - conexoes: a sidebar de Configurações com o grupo Conexões (UMI-33), contra a L12.1 em
//     design/l12-conexoes/ (escala 2), e a página SDKs (UMI-35), contra a L12.2 (1x em 1440 e 768,
//     2x em 375);
//   - componentes: a galeria (/galeria) contra os quadros da L1 à L4 e o painel da L6, em design/.
//     Mostra também o pior componente do quadro, porque o fundo vazio esconde a diferença de um só.
//
//   pnpm dev                                    # em outro terminal
//   node scripts/visual-compare.mjs [--url http://localhost:3000] [--suite usuarios] [--only users]
//
// As respostas da API são simuladas no navegador (page.route), então não precisa de banco nem de
// e-mail. As capturas e os diffs ficam em .visual-compare/ (ignorada pelo git).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.visual-compare');
const THRESHOLD = 95;
const EMAIL = 'voce@exemplo.com';

const args = process.argv.slice(2);
const argValue = name => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const baseUrl = (argValue('--url') ?? 'http://localhost:3000').replace(/\/$/, '');
const only = argValue('--only')?.split(',');
const onlySuite = argValue('--suite');

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
const THEMES = ['light', 'dark'];

const never = () => new Promise(() => {});
const json = (status, body) => route =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

// Em cada página, o primeiro pedido responde 200 e os seguintes ficam pendentes (o reenvio em andamento).
function resendHangs() {
  const calls = new WeakMap();
  return route => {
    const page = route.request().frame().page();
    const count = calls.get(page) ?? 0;
    calls.set(page, count + 1);
    return count === 0 ? json(200, { ok: true })(route) : never();
  };
}

async function submitEmail(page) {
  await page.getByLabel('E-mail').fill(EMAIL);
  await page.getByRole('button', { name: 'Enviar link' }).click();
}

async function clickSignIn(page) {
  await page.getByRole('button', { name: 'Entrar' }).click();
}

// 2FA (E2.2.2): o partial token plantado no sessionStorage antes de abrir a página, como o link mágico
// deixa. Os códigos digitados são os dos quadros.
const TWO_FACTOR_PATH = '/login/two-factor';
const TWO_FACTOR_SESSION = { 'umami.partial-token': 'visual-compare-partial-token' };
const VERIFY_2FA = '/api/2fa/verify';

async function typeCode(page, code) {
  await page.getByLabel('Dígito 1').click();
  await page.keyboard.type(code);
}

// O bloqueio termina às 14:32 do fuso do navegador, como no quadro, num dia que nunca chega.
const LOCKED_UNTIL = '2099-01-01T14:32:00';

// Cada tela: a rota, a resposta simulada da API e como chegar ao estado.
const MAGIC_LINK_SCREENS = {
  login: {
    image: 'l6-1-login',
    path: '/login',
    ready: page => page.getByLabel('E-mail').waitFor(),
  },
  'login-sending': {
    image: 'l6-1-login-enviando',
    path: '/login',
    api: { '/api/auth/magic-link': never },
    act: submitEmail,
    ready: page =>
      page.getByRole('button', { name: 'Enviar link' }).and(page.locator(':disabled')).waitFor(),
  },
  'login-error': {
    image: 'l6-1-login-erro',
    path: '/login',
    api: { '/api/auth/magic-link': json(500, { error: { message: 'error', status: 500 } }) },
    act: submitEmail,
    ready: page => page.getByText('Ocorreu um erro.').waitFor(),
    blur: true,
  },
  'check-email': {
    image: 'l6-1-confira-email',
    path: '/login',
    api: { '/api/auth/magic-link': json(200, { ok: true }) },
    act: submitEmail,
    ready: page => page.getByText('Confira seu e-mail').waitFor(),
    blur: true,
  },
  // "Enviar de novo" com o pedido em andamento.
  'check-email-resending': {
    image: 'l6-1-confira-email-reenviando',
    path: '/login',
    api: { '/api/auth/magic-link': resendHangs() },
    act: async page => {
      await submitEmail(page);
      await page.getByRole('button', { name: 'Enviar de novo' }).click();
    },
    ready: page => page.locator('[aria-busy="true"]').waitFor(),
    blur: true,
  },
  'magic-link': {
    image: 'l6-2-link',
    path: '/login/magic-link?token=visual-compare',
    ready: page =>
      page.getByRole('button', { name: 'Entrar' }).and(page.locator(':enabled')).waitFor(),
  },
  'magic-link-sending': {
    image: 'l6-2-link-entrando',
    path: '/login/magic-link?token=visual-compare',
    api: { '/api/auth/magic-link/verify': never },
    act: clickSignIn,
    ready: page =>
      page.getByRole('button', { name: 'Entrar' }).and(page.locator(':disabled')).waitFor(),
  },
  'magic-link-invalid': {
    image: 'l6-2-link-invalido',
    path: '/login/magic-link?token=visual-compare',
    api: {
      '/api/auth/magic-link/verify': json(401, {
        error: { message: 'Unauthorized', code: 'magic-link-invalid', status: 401 },
      }),
    },
    act: clickSignIn,
    ready: page => page.getByText('Link inválido ou expirado').waitFor(),
    blur: true,
  },
  'magic-link-error': {
    image: 'l6-2-link-erro',
    path: '/login/magic-link?token=visual-compare',
    api: { '/api/auth/magic-link/verify': json(500, { error: { message: 'error', status: 500 } }) },
    act: clickSignIn,
    ready: page => page.getByText('Ocorreu um erro.').waitFor(),
    blur: true,
  },
  // Dois dígitos, com o foco no terceiro.
  '2fa-code': {
    image: 'l6-3-2fa-codigo',
    path: TWO_FACTOR_PATH,
    session: TWO_FACTOR_SESSION,
    act: page => typeCode(page, '48'),
    ready: page => page.getByLabel('Dígito 3').and(page.locator(':focus')).waitFor(),
  },
  '2fa-backup': {
    image: 'l6-3-2fa-reserva',
    path: TWO_FACTOR_PATH,
    session: TWO_FACTOR_SESSION,
    act: page => page.getByRole('button', { name: 'Usar código de reserva' }).click(),
    ready: page => page.getByLabel('Código de reserva').and(page.locator(':focus')).waitFor(),
  },
  '2fa-verifying': {
    image: 'l6-3-2fa-verificando',
    path: TWO_FACTOR_PATH,
    session: TWO_FACTOR_SESSION,
    api: { [VERIFY_2FA]: never },
    act: page => typeCode(page, '482913'),
    ready: page => page.locator('[aria-busy="true"]').waitFor(),
    blur: true,
  },
  '2fa-error': {
    image: 'l6-3-2fa-erro',
    path: TWO_FACTOR_PATH,
    session: TWO_FACTOR_SESSION,
    api: {
      [VERIFY_2FA]: json(400, {
        error: {
          message: 'Invalid verification code',
          code: 'two-factor-error-invalid-code',
          status: 400,
        },
      }),
    },
    act: page => typeCode(page, '482913'),
    // O texto de erro da tela; o anunciador de rotas do Next também tem role="alert".
    ready: page => page.locator('p[role="alert"]').waitFor(),
    blur: true,
  },
  '2fa-locked': {
    image: 'l6-3-2fa-bloqueado',
    path: TWO_FACTOR_PATH,
    session: TWO_FACTOR_SESSION,
    api: {
      [VERIFY_2FA]: json(429, {
        error: {
          message: 'Too many failed attempts',
          code: 'two-factor-error-too-many-attempts',
          lockedUntil: LOCKED_UNTIL,
        },
      }),
    },
    act: page => typeCode(page, '482913'),
    ready: page => page.getByText('Tente de novo às 14:32.').waitFor(),
    blur: true,
  },
  // Tela de carregamento (E2.3.2): o login conferindo a sessão, que não responde. A raiz, o logout,
  // o SSO e o app usam a mesma tela.
  carregando: {
    image: 'l6-3-carregando',
    path: '/login',
    api: { '/api/auth/verify': never },
    waitUntil: 'domcontentloaded',
    ready: page => page.getByRole('status', { name: 'Carregando' }).waitFor(),
  },
};

// UMI-4.6: telas logadas. Toda a API é simulada com um admin e três usuários (um sem e-mail).
const CREATED = '2026-11-02T12:00:00.000Z';
const LOGIN = {
  id: '00000000-0000-4000-8000-000000000001',
  username: 'admin',
  email: 'admin@exemplo.com',
  role: 'admin',
  createdAt: CREATED,
  isAdmin: true,
  twoFactorRequired: false,
  teams: [],
};
const USERS = [
  { ...LOGIN, _count: { websites: 4 } },
  {
    id: '00000000-0000-4000-8000-000000000002',
    username: 'maria',
    email: 'maria@exemplo.com',
    role: 'user',
    createdAt: CREATED,
    twoFactorRequired: false,
    _count: { websites: 2 },
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    username: 'joao',
    email: null,
    role: 'view-only',
    createdAt: CREATED,
    twoFactorRequired: false,
    _count: { websites: 0 },
  },
];
const paged = data => ({ data, count: data.length, page: 1, pageSize: 20 });

function usersApi(path, method) {
  if (path === '/api/auth/verify') return LOGIN;
  if (path === '/api/me') return { user: LOGIN, authType: 'session' };
  if (path === '/api/2fa/status') {
    return { isEnabled: true, isRequired: false, isConfigured: true, requiredReason: null };
  }
  if (path === '/api/admin/users') return paged(USERS);
  const user = USERS.find(item => path === `/api/users/${item.id}`);
  if (user && method === 'GET') return user;
  if (method === 'GET') return paged([]);
  return { ok: true };
}

const signOutButton = page => page.getByRole('button', { name: 'Sair de todos os aparelhos' });

const USERS_SCREENS = {
  users: {
    path: '/admin/users',
    ready: page => page.getByText('maria@exemplo.com').waitFor(),
  },
  'user-add': {
    path: '/admin/users',
    act: async page => {
      await page.getByText('maria@exemplo.com').waitFor();
      await page.getByRole('button', { name: /Criar usuário/ }).click();
    },
    ready: page => page.getByRole('dialog').getByText('E-mail').waitFor(),
    blur: true,
  },
  'user-edit': {
    path: `/admin/users/${USERS[1].id}`,
    ready: page => page.locator('input[value="maria@exemplo.com"]').waitFor(),
  },
  'user-edit-no-email': {
    path: `/admin/users/${USERS[2].id}`,
    ready: page => page.locator('input[value="joao"]').waitFor(),
  },
  profile: {
    path: '/settings/profile',
    ready: page => page.getByText('admin@exemplo.com').waitFor(),
  },
  security: {
    path: '/settings/security',
    ready: page => signOutButton(page).waitFor(),
  },
  'security-sign-out': {
    path: '/settings/security',
    act: page => signOutButton(page).click(),
    ready: page => page.getByRole('dialog').getByText('Todas as suas sessões').waitFor(),
    blur: true,
  },
  'security-2fa-disable': {
    path: '/settings/security',
    act: async page => {
      await signOutButton(page).waitFor();
      await page.getByRole('switch').click();
    },
    ready: page => page.getByRole('dialog').getByText('Insira o código de verificação').waitFor(),
    blur: true,
  },
};

// E3.1.1: a lista de sites, com os oito sites do quadro da L7.1. A data de criação conta a partir de
// agora, para "há 3 meses" sair igual ao quadro em qualquer dia.
const MONTH = 30 * 24 * 60 * 60 * 1000;
const ago = months => new Date(Date.now() - months * MONTH).toISOString();
const RISING = [1, 3, 2, 5, 4, 7, 10];
const FALLING = [7, 5, 10, 4, 6, 2, 1];
const SITES = [
  ['Loja Exemplo', 'loja.exemplo.com.br', 3, RISING, 2418],
  ['Blog pessoal', 'blog.exemplo.com.br', 5, FALLING, 731],
  ['Documentação', 'docs.exemplo.com.br', 6, RISING, 1204],
  ['Portfólio', 'portfolio.exemplo.com', 8, FALLING, 96],
  ['Curso de fotografia', 'curso.exemplo.com.br', 10, RISING, 318],
  ['Newsletter', 'news.exemplo.com', 13, [0, 0, 0, 0, 0, 0, 0], 0],
  ['Site institucional', 'exemplo.com.br', 14, RISING, 5872],
  ['Central de ajuda', 'ajuda.exemplo.com.br', 26, FALLING, 640],
].map(([name, domain, months, values, total], index) => ({
  id: `00000000-0000-4000-8000-00000000010${index}`,
  name,
  domain,
  createdAt: ago(months),
  values,
  total,
}));

function sitesApi({ websites = SITES, role = 'admin', replayConfig, shares = [], teams = [] }) {
  const login = { ...LOGIN, username: 'Adriano', role, isAdmin: role === 'admin' };

  return (path, method) => {
    if (path === '/api/auth/verify') return login;
    if (path === '/api/me') return { user: login, authType: 'session' };
    if (path === `/api/users/${LOGIN.id}/websites`) {
      return paged(websites.map(({ values, total, ...site }) => site));
    }
    // Configurações do site (E3.2.1): o site da lista, sem time.
    const site = websites?.find(({ id }) => path === `/api/websites/${id}`);
    if (site) {
      const { values, total, ...website } = site;
      return { ...website, userId: LOGIN.id, teamId: null, replayConfig: replayConfig ?? null };
    }
    // Links de compartilhamento do site (E3.4.1) e o link aberto na edição (E3.4.2).
    if (websites?.some(({ id }) => path === `/api/websites/${id}/shares`)) return paged(shares);
    const share = shares.find(({ id }) => path === `/api/share/id/${id}`);
    if (share) return share;
    // As equipes da pessoa (E3.5.2): com uma em que ela é proprietária, o Transferir libera.
    if (path === `/api/users/${LOGIN.id}/teams`) return paged(teams);
    if (path === '/api/websites/charts') {
      return {
        data: Object.fromEntries(websites.map(({ id, values, total }) => [id, { values, total }])),
      };
    }
    if (method === 'GET') return paged([]);
    return { ok: true };
  };
}

// O site salvo no quadro do código.
const NEW_SITE = {
  id: '00000000-0000-0000-0000-000000000000',
  name: 'Estúdio de ioga',
  domain: 'ioga.exemplo.com.br',
};

const SITES_SCREENS = {
  tabela: {
    image: 'l7-1-tabela',
    // O quadro mostra a lista ordenada pelo nome.
    path: '/websites?orderBy=name',
    // Em 375 só há cartões (E3.1.2).
    viewports: VIEWPORTS.filter(({ width }) => width >= 768),
    ready: page => page.getByText('2.418').waitFor(),
  },
  carregando: {
    image: 'l7-1-carregando',
    path: '/websites',
    sites: { websites: null },
    waitUntil: 'load',
    ready: page => page.getByRole('status').first().waitFor(),
  },
  vazio: {
    image: 'l7-1-vazio',
    path: '/websites',
    sites: { websites: [] },
    ready: page => page.getByText('Adicione seu primeiro site').waitFor(),
  },
  'vazio-sem-permissao': {
    image: 'l7-1-vazio-sem-permissao',
    path: '/websites',
    sites: { websites: [], role: 'view-only' },
    ready: page => page.getByText('Adicione seu primeiro site').waitFor(),
  },
  // E3.1.2: a lista em cartões. Em 375 é o que abre; em 768 e 1440, a escolha salva na troca de visão.
  // O quadro de 375 tem a lista inteira (1350 px de altura).
  cartoes: {
    image: 'l7-1-cartoes',
    path: '/websites?orderBy=name',
    storage: { 'umami.datagrid.displayMode': 'cards' },
    // A ordenação acima dos cartões fica fora: os quadros não a mostram (design-system.md, E0.4.2).
    hide: ['[data-card-sort]'],
    viewports: VIEWPORTS.map(viewport =>
      viewport.width === 375 ? { ...viewport, height: 1350 } : viewport,
    ),
    ready: page => page.getByText('2.418 visitantes em 7 dias').first().waitFor(),
  },
  'busca-sem-resultado': {
    image: 'l7-1-busca-sem-resultado',
    path: '/websites?search=padaria',
    sites: { websites: [] },
    ready: page => page.getByText('Nenhum resultado encontrado.').waitFor(),
  },
  // E3.1.3: o modal "Adicionar site" sobre a lista, do preenchimento ao código.
  adicionar: {
    image: 'l7-1-adicionar',
    path: '/websites?orderBy=name',
    act: page => fillWebsite(page, 'ioga.exemplo.com.br'),
    ready: page => page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).waitFor(),
    blur: true,
  },
  'dominio-invalido': {
    image: 'l7-1-adicionar-dominio-invalido',
    path: '/websites?orderBy=name',
    act: async page => {
      await fillWebsite(page, 'estúdio de ioga');
      await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
    },
    ready: page => page.getByRole('dialog').getByText('Domínio inválido').waitFor(),
    blur: true,
  },
  salvando: {
    image: 'l7-1-adicionar-salvando',
    path: '/websites?orderBy=name',
    api: { '/api/websites': never },
    act: async page => {
      await fillWebsite(page, 'ioga.exemplo.com.br');
      await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
    },
    ready: page => page.getByRole('dialog').getByRole('button', { name: 'Salvando' }).waitFor(),
    blur: true,
  },
  codigo: {
    image: 'l7-1-adicionar-codigo',
    path: '/websites?orderBy=name',
    api: { '/api/websites': json(200, NEW_SITE) },
    act: async page => {
      await fillWebsite(page, 'ioga.exemplo.com.br');
      await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
      await showExampleHost(page, page.getByRole('dialog').locator('pre code'));
    },
    ready: page => page.getByRole('dialog').getByRole('button', { name: 'Copiar' }).waitFor(),
    blur: true,
  },
};

// E3.2.1: a moldura das configurações do site. A comparação vai do topo até a borda de cima do
// primeiro cartão (barra, breadcrumb, cabeçalho e a largura da coluna): os cartões são da E3.2.2,
// E3.3, E3.4 e E3.5.
SITES_SCREENS.configuracoes = {
  image: 'l7-2-configuracoes-desligado',
  // A mesma página de `/websites/{id}/settings`, cujo layout busca o site no banco (no servidor).
  path: `/settings/websites/${SITES[0].id}`,
  ready: async page => {
    await page.getByRole('heading', { name: 'Loja Exemplo' }).waitFor();
    await page.locator('[data-slot="panel"]').first().waitFor();
  },
  crop: async page => {
    const box = await page.locator('[data-slot="panel"]').first().boundingBox();
    return { height: Math.ceil(box.y) + 2 };
  },
};

// E3.2.2: os cartões "Dados do site" e "Código de rastreamento". A comparação vai do topo até a borda
// de baixo do segundo cartão (moldura e os dois cartões); os outros são da E3.3, E3.4 e E3.5. O site
// tem o ID do quadro, e a tela tem a altura do quadro, para os dois cartões caberem em 375. O par de
// 375 escuro fica em 94,97%, aceito pelo dono: o quadro usa heading-m no título do cartão, e o `Panel`
// segue o heading-s da L2. A diferença de 4 px desce o resto do cartão.
const SETTINGS_SITE = { ...SITES[0], id: NEW_SITE.id };

SITES_SCREENS['configuracoes-cartoes'] = {
  image: 'l7-2-configuracoes-desligado',
  path: `/settings/websites/${SETTINGS_SITE.id}`,
  sites: { websites: [SETTINGS_SITE, ...SITES.slice(1)] },
  viewports: [
    { width: 375, height: 1661 },
    { width: 768, height: 1393 },
    { width: 1440, height: 1526 },
  ],
  act: page => showExampleHost(page, page.locator('[data-slot="code-block"] pre code')),
  ready: async page => {
    await page.getByRole('heading', { name: 'Loja Exemplo' }).waitFor();
    await page.locator('[data-test="text-field-websiteId"]').waitFor();
  },
  crop: async page => {
    const box = await page.locator('[data-slot="panel"]').nth(1).boundingBox();
    return { height: Math.ceil(box.y + box.height) + 2 };
  },
};

// O script aponta para o servidor local; o quadro, para o endereço de exemplo. Só o texto na tela
// muda, para a quebra de linha ser a mesma.
async function showExampleHost(page, code) {
  await code.waitFor();
  await code.evaluate((element, origin) => {
    element.textContent = element.textContent.replace(origin, 'https://analytics.exemplo.com.br');
  }, new URL(baseUrl).origin);
}
// E3.3.1: o cartão "Mapas de calor", desligado e ligado. Os cartões de cima são de outras tarefas
// (E3.2.2), então a comparação recorta só o cartão: na captura, onde ele está; no quadro, a mesma
// caixa a partir do topo do cartão no quadro (797 em 375, 709 em 768 e 1440).
const HEATMAP_CARD = '[data-test="panel-heatmaps"]';
const HEATMAP_FRAME_TOP = { 375: 797, 768: 709, 1440: 709 };
const heatmapScreen = (image, replayConfig) => ({
  image,
  path: `/settings/websites/${SITES[0].id}`,
  // Janela alta: o cartão fica abaixo da primeira dobra, e a captura é só da janela.
  viewports: VIEWPORTS.map(({ width }) => ({ width, height: 2400 })),
  sites: { replayConfig },
  ready: async page => {
    await page.locator(HEATMAP_CARD).waitFor();
    if (!replayConfig) return;
    // O código leva o endereço do `next dev` e o id do site de teste; o quadro usa o domínio e o id de
    // exemplo. Só esse texto é trocado, para a comparação medir o layout e não o dado.
    const code = page.locator(`${HEATMAP_CARD} [data-slot="code-block"] code`);
    await code.waitFor();
    await code.evaluate(
      (node, [id, origin]) => {
        node.textContent = node.textContent
          .replace(window.location.origin, origin)
          .replace(id, '00000000-0000-0000-0000-000000000000');
      },
      [SITES[0].id, 'https://analytics.exemplo.com.br'],
    );
  },
  crop: async page => {
    const box = await page.locator(HEATMAP_CARD).boundingBox();
    const width = page.viewportSize().width;
    const area = {
      x: Math.round(box.x),
      width: Math.round(box.width),
      height: Math.round(box.height),
    };
    return {
      actual: { ...area, y: Math.round(box.y) },
      expected: { ...area, y: HEATMAP_FRAME_TOP[width] },
    };
  },
});
SITES_SCREENS['mapas-desligado'] = heatmapScreen('l7-2-configuracoes-desligado', null);
SITES_SCREENS['mapas-ligado'] = heatmapScreen('l7-2-configuracoes-mapas', {
  heatmapEnabled: true,
  heatmapSampleRate: 0.15,
});

// E3.5.1: o cartão "Zona de perigo", recortado da captura e do quadro. Os cartões de cima são de
// outras tarefas e mudam a altura da página, então o recorte segue o cartão na captura e fica no
// lugar dele no quadro (`board`, em px do quadro). O quadro mostra o Transferir desabilitado
// (`disabled-user`): a pessoa não é proprietária nem gerente de equipe nenhuma.
// O quadro desenha o título do cartão em 16 px (heading-m); o `Panel` fica em 14 px, como a L2
// aprovou (decisão do Adriano em 2026-12-15). Isso sobe as linhas 4 px: o recorte compensa só esse
// deslocamento (`shift`), e a faixa do título continua comparada como está.
const DANGER_ZONE_BOARD = {
  375: { x: 32, y: 2346, width: 686, height: 880 },
  768: { x: 48, y: 2138, width: 1440, height: 552 },
  1440: { x: 528, y: 2138, width: 1536, height: 552 },
};

SITES_SCREENS['zona-de-perigo'] = {
  image: 'l7-2-configuracoes-desligado',
  path: `/settings/websites/${SITES[0].id}`,
  ready: page => page.getByText('Zona de perigo').waitFor(),
  crop: async page => {
    const card = page.locator('[data-slot="panel"]').last();
    await card.evaluate(element => element.scrollIntoView({ block: 'center' }));
    const box = await card.boundingBox();
    const inset = page.viewportSize().width < 768 ? 16 : 24;
    // Da borda e do recuo até o fim do título de 16 do quadro; daí para baixo, a captura vem 4 acima.
    return {
      card: box,
      board: DANGER_ZONE_BOARD[page.viewportSize().width],
      shift: { at: 1 + inset + 24, by: 4 },
    };
  },
};

// E3.4.1: o cartão "Compartilhar" e a linha de link. Como na zona de perigo, o recorte segue o
// cartão na captura e fica no lugar dele no quadro (`board`, em px do quadro), e o título de 14 px do
// `Panel` contra o de 16 do quadro é compensado (`shift`). Os links levam o endereço do quadro.
const SHARES = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    name: 'Relatório do cliente',
    slug: 'cliente-exemplo',
    // As seções marcadas no quadro de editar (E3.4.2).
    parameters: { overview: true, events: true, goals: true, utm: true, revenue: true },
  },
  { id: '00000000-0000-4000-8000-000000000202', name: 'Painel da equipe', slug: 'equipe-exemplo' },
];
const SHARE_CARD = '[data-test="panel-share"]';
const SHARE_ROW = '[data-test="share-row"]';

// O link mostra o `next dev`; o quadro, o endereço de exemplo. Só o texto na tela muda.
async function showExampleShareHost(page) {
  await page.locator(SHARE_ROW).first().waitFor();
  await page.evaluate(selector => {
    for (const row of document.querySelectorAll(`${selector} > span:nth-child(2)`)) {
      row.textContent = row.textContent.replace(window.location.host, 'analytics.exemplo.com.br');
    }
  }, SHARE_ROW);
}

// Vazio, contra `l7-2-configuracoes-desligado`.
const SHARE_EMPTY_BOARD = {
  375: { x: 32, y: 1834, width: 686, height: 464 },
  768: { x: 48, y: 1654, width: 1440, height: 436 },
  1440: { x: 528, y: 1654, width: 1536, height: 436 },
};

SITES_SCREENS['compartilhar-vazio'] = {
  image: 'l7-2-configuracoes-desligado',
  path: `/settings/websites/${SITES[0].id}`,
  ready: page => page.getByText('Nenhum link criado ainda.').waitFor(),
  crop: async page => {
    const card = page.locator(SHARE_CARD);
    await card.evaluate(element => element.scrollIntoView({ block: 'center' }));
    const box = await card.boundingBox();
    const phone = page.viewportSize().width < 768;
    const inset = phone ? 16 : 24;
    return {
      card: box,
      board: SHARE_EMPTY_BOARD[page.viewportSize().width],
      // Em 375 a linha do título tem a altura de "Adicionar" (36) no quadro e aqui: nada a compensar.
      shift: { at: 1 + inset + 24, by: phone ? 0 : 4 },
    };
  },
};

// A lista atrás do diálogo de excluir, contra `l7-3-compartilhar-excluir` (só 768 e 1440: em 375 o
// painel inferior cobre a lista). O diálogo é da E3.4.2: a captura põe o cartão no pé da tela, longe
// dele, e compara só o cartão, com o fundo escurecido dos dois lados. Em 768 o diálogo do quadro cobre
// o topo do cartão, e a comparação começa 30 px abaixo da borda (`skip`).
const SHARE_LIST_BOARD = {
  768: { x: 48, y: 1212, width: 1440, height: 502, skip: 30 },
  1440: { x: 528, y: 1212, width: 1536, height: 502, skip: 0 },
};

SITES_SCREENS['compartilhar-lista'] = {
  image: 'l7-3-compartilhar-excluir',
  path: `/settings/websites/${SITES[0].id}`,
  sites: { shares: SHARES },
  viewports: VIEWPORTS.filter(({ width }) => width >= 768),
  act: async page => {
    await showExampleShareHost(page);
    const card = page.locator(SHARE_CARD);
    await card.evaluate(element => element.scrollIntoView({ block: 'end' }));
    await card.locator(SHARE_ROW).first().getByRole('button', { name: 'Excluir' }).click();
  },
  ready: page => page.getByRole('dialog').waitFor(),
  crop: async page => {
    const box = await page.locator(SHARE_CARD).boundingBox();
    const { skip, ...board } = SHARE_LIST_BOARD[page.viewportSize().width];
    const inset = 24;
    return {
      card: { x: box.x, y: box.y + skip },
      board: { ...board, y: board.y + skip * 2, height: board.height - skip * 2 },
      shift: { at: 1 + inset + 24 - skip, by: 4 },
    };
  },
};

// O "Cartão de compartilhamento" de 375 e a "Linha de compartilhamento" (Padrão e Hover) contra
// `l7-2-componentes`. O cartão do quadro tem 293 de largura: a captura usa a mesma, e a linha tem os
// 718 do cartão em 768 e 1440.
const shareComponentScreen = ({ viewport, width, expected, hover, themes }) => ({
  themes,
  image: (_viewport, theme) => `l7-2-componentes-${THEME_SUFFIX[theme]}`,
  path: `/settings/websites/${SITES[0].id}`,
  sites: { shares: SHARES },
  viewports: [viewport],
  act: async page => {
    await showExampleShareHost(page);
    const row = page.locator(SHARE_ROW).first();
    if (width) await row.evaluate((element, value) => (element.style.width = value), `${width}px`);
    await row.evaluate(element => element.scrollIntoView({ block: 'center' }));
  },
  ready: page => page.locator(SHARE_ROW).first().waitFor(),
  crop: async page => {
    const row = page.locator(SHARE_ROW).first();
    if (hover) await row.hover({ position: { x: 4, y: 4 } });
    // No quadro escuro o cartão fica mais acima: não há a linha de hover.
    const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
    const box = await row.boundingBox();
    const { darkY = expected.y, ...frame } = expected;
    return {
      actual: {
        x: Math.round(box.x),
        y: Math.round(box.y),
        width: expected.width,
        height: expected.height,
      },
      expected: { ...frame, y: dark ? darkY : frame.y },
    };
  },
});

// E3.5.2: os diálogos de transferir, redefinir e excluir o site, abertos pela zona de perigo. Compara
// só o diálogo: na captura, onde ele está; no quadro, a caixa dele (`DIALOG_BOARD`, em px de tela,
// com a borda). Em 768 e 1440 o diálogo fica no centro, então as caixas se alinham pelo centro; em
// 375 ele vira painel inferior, e as caixas se alinham por baixo.
const DIALOG_BOARD = {
  transferir: {
    375: { x: 0, y: 536, width: 375, height: 276 },
    768: { x: 184, y: 380, width: 400, height: 264 },
    1440: { x: 520, y: 318, width: 400, height: 264 },
  },
  confirmacao: {
    375: { x: 0, y: 488, width: 375, height: 324 },
    768: { x: 184, y: 356, width: 400, height: 312 },
    1440: { x: 520, y: 294, width: 400, height: 312 },
  },
};
const TRANSFER_TEAM = {
  id: '00000000-0000-4000-8000-000000000201',
  name: 'Marketing',
  members: [{ userId: LOGIN.id, role: 'team-owner' }],
};

const dangerDialogScreen = (image, board, open) => ({
  image,
  path: `/settings/websites/${SITES[0].id}`,
  sites: { teams: [TRANSFER_TEAM] },
  act: async page => {
    await page.getByText('Zona de perigo').waitFor();
    await open(page);
  },
  ready: page => page.getByRole('dialog').waitFor(),
  blur: true,
  crop: async page => {
    const box = await page.locator('[data-slot="modal-panel"]').boundingBox();
    const { width, height } = page.viewportSize();
    const frame = DIALOG_BOARD[board][width];
    const y =
      width < 768 ? height - frame.height : Math.round(box.y + box.height / 2 - frame.height / 2);
    return {
      actual: { x: Math.round(box.x), y, width: frame.width, height: frame.height },
      expected: frame,
    };
  },
});

SITES_SCREENS['compartilhar-cartao'] = shareComponentScreen({
  viewport: { width: 375, height: 812 },
  width: 293,
  expected: { x: 48, y: 184, darkY: 128, width: 293, height: 86 },
});
SITES_SCREENS['compartilhar-linha'] = shareComponentScreen({
  viewport: { width: 1440, height: 900 },
  expected: { x: 48, y: 48, width: 718, height: 48 },
});
SITES_SCREENS['compartilhar-linha-hover'] = shareComponentScreen({
  viewport: { width: 1440, height: 900 },
  expected: { x: 48, y: 104, width: 718, height: 48 },
  hover: true,
  // O quadro escuro não tem a linha de hover.
  themes: ['light'],
});
SITES_SCREENS.transferir = dangerDialogScreen('l7-3-transferir', 'transferir', async page => {
  await page.getByRole('button', { name: 'Transferir', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox', { name: 'Equipe' }).click();
  await page.getByRole('option', { name: TRANSFER_TEAM.name }).click();
});
SITES_SCREENS.redefinir = dangerDialogScreen('l7-3-redefinir', 'confirmacao', page =>
  page.getByRole('button', { name: 'Redefinir', exact: true }).click(),
);
SITES_SCREENS.excluir = dangerDialogScreen('l7-3-excluir', 'confirmacao', async page => {
  await page.locator('[data-test="button-delete"]').click();
  await page.getByRole('dialog').getByRole('textbox').fill('DELETE');
});

// E3.4.2: o formulário do link (novo e editar) e a exclusão, abertos pelo cartão "Compartilhar".
// Compara só o diálogo, como na E3.5.2: no quadro, a caixa dele com a borda (`SHARE_DIALOG_BOARD`, em
// px de tela). Em 768 e 1440 as caixas se alinham pelo centro; em 375 o formulário ocupa a tela toda,
// e a exclusão vira painel inferior, alinhada por baixo.
const SHARE_DIALOG_BOARD = {
  novo: {
    375: { x: 0, y: 0, width: 375, height: 812 },
    768: { x: 84, y: 217, width: 600, height: 590 },
    1440: { x: 420, y: 155, width: 600, height: 590 },
  },
  editar: {
    375: { x: 0, y: 0, width: 375, height: 812 },
    768: { x: 84, y: 178, width: 600, height: 668 },
    1440: { x: 420, y: 116, width: 600, height: 668 },
  },
  excluir: {
    375: { x: 0, y: 566, width: 375, height: 246 },
    768: { x: 184, y: 395, width: 400, height: 234 },
    1440: { x: 520, y: 333, width: 400, height: 234 },
  },
};

const shareDialogScreen = (board, open, ready) => ({
  image: `l7-3-compartilhar-${board}`,
  path: `/settings/websites/${SITES[0].id}`,
  sites: { shares: SHARES },
  act: async page => {
    await page.locator(SHARE_ROW).first().waitFor();
    await open(page);
  },
  ready: async page => {
    await page.getByRole('dialog').waitFor();
    await ready?.(page);
  },
  blur: true,
  crop: async page => {
    const box = await page.locator('[data-slot="modal-panel"]').boundingBox();
    const { width, height } = page.viewportSize();
    const frame = SHARE_DIALOG_BOARD[board][width];
    const y =
      width < 768 ? height - frame.height : Math.round(box.y + box.height / 2 - frame.height / 2);
    return {
      actual: { x: Math.round(box.x), y, width: frame.width, height: frame.height },
      expected: frame,
    };
  },
});

SITES_SCREENS['compartilhar-novo'] = shareDialogScreen('novo', page =>
  page.locator(SHARE_CARD).getByRole('button', { name: 'Adicionar' }).click(),
);
SITES_SCREENS['compartilhar-editar'] = shareDialogScreen(
  'editar',
  page => page.locator(SHARE_ROW).first().getByRole('button', { name: 'Editar' }).click(),
  async page => {
    const dialog = page.getByRole('dialog');
    await dialog.locator('input[value="Relatório do cliente"]').waitFor();
    // O link mostra o `next dev`; o quadro, o endereço de exemplo.
    await dialog.locator('textarea[readonly]').evaluate(input => {
      input.value = input.value.replace(window.location.origin, 'https://analytics.exemplo.com.br');
    });
  },
);
SITES_SCREENS['compartilhar-excluir'] = shareDialogScreen('excluir', page =>
  page.locator(SHARE_ROW).first().getByRole('button', { name: 'Excluir' }).click(),
);

async function fillWebsite(page, domain) {
  await page.getByText('Loja Exemplo').first().waitFor();
  await page.getByRole('button', { name: 'Adicionar site' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('[data-test="input-name"] input').fill(NEW_SITE.name);
  await dialog.locator('[data-test="input-domain"] input').fill(domain);
}

// E1.3: o modal de configurar o 2FA e o dos códigos de reserva. Compara só o painel do modal, porque
// a página por baixo é de outras tarefas: o exigido contra a prancha da L5.3 (escala 1, painel em
// 421 × 1735) e o opcional contra a L11.1 (escala 2; em 375 o modal ocupa a tela, e vale a tela toda).
// Os quadros da L11 já têm os textos novos da E7.3: a suíte troca só essas chaves no pt-BR.
// PNG transparente de 1 × 1: o fundo rebaixado do QR aparece, como no quadro.
const TWO_FACTOR_QR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const TWO_FACTOR_SECRET = 'JBSWY3DPEHPK3PXP';
const BACKUP_CODES = Array.from({ length: 10 }, (_, index) => {
  const part = String(index + 1).padStart(16, '0');
  return `${part}-${part}`;
});
const L11_TWO_FACTOR_TEXTS = {
  label: {
    'two-factor-success-title': 'Autenticação de dois fatores ativada',
    'two-factor-save-backup-codes': 'Guarde os códigos de reserva',
    'two-factor-saved-codes': 'Guardei os meus códigos de reserva',
  },
  message: {
    'two-factor-setup-description':
      'Cada vez que você entrar, além do link de acesso, use um aplicativo autenticador para gerar um código único.',
    'two-factor-backup-description':
      'Se você perder o acesso ao aplicativo autenticador, use um destes códigos para entrar. Cada um funciona uma vez, e eles não aparecem de novo.',
  },
};

function twoFactorApi(status) {
  return (path, method) => {
    if (path === '/api/auth/verify') return LOGIN;
    if (path === '/api/me') return { user: LOGIN, authType: 'session' };
    if (path === '/api/2fa/status') return status;
    if (path === '/api/2fa/setup/initiate') {
      return { qrCodeDataUrl: TWO_FACTOR_QR, manualKey: TWO_FACTOR_SECRET };
    }
    if (path === '/api/2fa/setup/confirm') return { backupCodes: BACKUP_CODES };
    if (method === 'GET') return paged([]);
    return { ok: true };
  };
}

const REQUIRED_STATUS = {
  isEnabled: false,
  isRequired: true,
  isConfigured: true,
  requiredReason: 'global',
};
const OPTIONAL_STATUS = {
  isEnabled: false,
  isRequired: false,
  isConfigured: true,
  requiredReason: null,
};

// Dois dígitos, com o foco no terceiro, como nos quadros.
async function typeTwoDigits(page) {
  const dialog = page.getByRole('dialog');
  await dialog.getByText(TWO_FACTOR_SECRET.slice(0, 4)).waitFor();
  await dialog.locator('input').first().click();
  await page.keyboard.type('48');
}

const TWO_FACTOR_SCREENS = {
  exigido: {
    status: REQUIRED_STATUS,
    path: '/websites',
    act: typeTwoDigits,
    // A prancha desenha "Confirmar" habilitado com 2 dígitos, mas a regra dela mesma (e o código)
    // só o habilita com os 6: o botão fica fora da conta.
    mask: ['[data-slot="modal-footer"] button'],
    board: { dir: 'l5-shell', image: 'l5-3-estados', x: 421, y: 1735 },
    viewports: [{ width: 1440, height: 900 }],
    scale: 1,
  },
  opcional: {
    status: OPTIONAL_STATUS,
    path: '/settings/security',
    texts: L11_TWO_FACTOR_TEXTS,
    act: async page => {
      await page.getByRole('switch').first().click();
      await typeTwoDigits(page);
    },
    image: { dir: 'l11-configuracoes-admin-compartilhamento', image: 'l11-1-ativar-2fa' },
  },
  // Os 6 dígitos confirmam e trazem os códigos de reserva (E1.3.2).
  codigos: {
    status: OPTIONAL_STATUS,
    path: '/settings/security',
    texts: L11_TWO_FACTOR_TEXTS,
    act: async page => {
      await page.getByRole('switch').first().click();
      await typeTwoDigits(page);
      await page.keyboard.type('1234');
      // O sexto dígito já envia o código. O foco cai em "Baixar códigos", com o anel do teclado; o
      // quadro desenha o modal parado.
      await page.getByText(BACKUP_CODES[0]).waitFor();
      await page.evaluate(() => document.activeElement?.blur());
    },
    image: { dir: 'l11-configuracoes-admin-compartilhamento', image: 'l11-1-codigos-de-reserva' },
  },
};

async function compareTwoFactor(browser) {
  const rows = [];

  for (const [name, screen] of Object.entries(TWO_FACTOR_SCREENS)) {
    if (only && !only.includes(name)) continue;
    const scale = screen.scale ?? 2;

    for (const viewport of screen.viewports ?? VIEWPORTS) {
      for (const theme of THEMES) {
        const key = `${name}-${viewport.width}-${theme}`;
        const context = await browser.newContext({
          viewport,
          deviceScaleFactor: scale,
          colorScheme: theme,
          locale: 'pt-BR',
          reducedMotion: 'reduce',
        });
        await context.addInitScript(themeValue => {
          localStorage.setItem('umami.theme', JSON.stringify(themeValue));
          localStorage.setItem('umami.locale', JSON.stringify('pt-BR'));
          localStorage.setItem('umami.auth', JSON.stringify('visual-compare-token'));
        }, theme);

        const page = await context.newPage();
        const api = twoFactorApi(screen.status);
        await page.route('**/api/**', route => {
          const request = route.request();
          return json(200, api(new URL(request.url()).pathname, request.method()))(route);
        });
        if (screen.texts) {
          await page.route('**/intl/messages/pt-BR.json', async route => {
            const response = await route.fetch();
            const messages = await response.json();
            const body = Object.fromEntries(
              Object.entries(messages).map(([group, values]) => [
                group,
                { ...values, ...screen.texts[group] },
              ]),
            );
            await route.fulfill({ response, body: JSON.stringify(body) });
          });
        }

        await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
        await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
        await page.evaluate(() => document.fonts.ready);
        await screen.act(page);
        await page.mouse.move(0, 0);
        await page.waitForTimeout(400);

        const file = join(outDir, `dois-fatores-${key}.png`);
        await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        const box = await page.locator('[data-slot="modal-panel"]').last().boundingBox();
        const masks = [];
        for (const selector of screen.mask ?? []) {
          masks.push(await page.locator(selector).boundingBox());
        }
        await context.close();

        const actual = PNG.sync.read(readFileSync(file));
        const frame = screen.board ?? screen.image;
        const expected = PNG.sync.read(
          readFileSync(
            join(
              root,
              'design',
              frame.dir,
              screen.board
                ? `${frame.image}-${THEME_SUFFIX[theme]}.png`
                : `${frame.image}-${viewport.width}-${THEME_SUFFIX[theme]}.png`,
            ),
          ),
        );

        // O painel, com a borda; em 375 ele é a tela.
        const panel = {
          x: Math.round(box.x * scale),
          y: Math.round(box.y * scale),
          width: Math.round(box.width * scale),
          height: Math.round(box.height * scale),
        };
        const fullScreen = viewport.width < 768;
        const actualArea = fullScreen
          ? { x: 0, y: 0, width: actual.width, height: actual.height }
          : panel;
        const expectedArea = screen.board
          ? { ...panel, x: screen.board.x * scale, y: screen.board.y * scale }
          : actualArea;
        // Recorta a menor altura dos dois: o que sobra de um lado conta como diferença.
        const height = Math.min(actualArea.height, expected.height - expectedArea.y);
        const crop = area => ({ ...area, height });
        const actualCrop = cropPng(actual, crop(actualArea));
        const expectedCrop = cropPng(expected, crop(expectedArea));
        // A máscara copia o quadro por cima da captura, no mesmo lugar do painel.
        for (const mask of masks) {
          const x = Math.round(mask.x * scale) - actualArea.x;
          const y = Math.round(mask.y * scale) - actualArea.y;
          const width = Math.min(Math.round(mask.width * scale), actualCrop.width - x);
          const maskHeight = Math.min(Math.round(mask.height * scale), height - y);
          PNG.bitblt(expectedCrop, actualCrop, x, y, width, maskHeight, x, y);
        }
        const diff = new PNG({ width: actualArea.width, height });
        const score = similarity(actualCrop, expectedCrop, diff) * (height / actualArea.height);
        writeFileSync(join(outDir, `dois-fatores-${key}-diff.png`), PNG.sync.write(diff));
        writeFileSync(join(outDir, `dois-fatores-${key}-layout.png`), PNG.sync.write(expectedCrop));

        rows.push({ key: `dois-fatores/${key}`, score });
        console.log(
          `${score >= THRESHOLD ? 'ok  ' : 'FAIL'} dois-fatores/${key} ${score.toFixed(2)}%`,
        );
      }
    }
  }

  return rows;
}

// E4.1.1: o cabeçalho do painel do site (ícone, "N online", nome e domínio) contra a L8
// (`l8-3-tempo-real-dados`, a tela sem controles). A rota `/websites/{id}` busca o site no banco (no
// servidor), então a captura vem do share do Tempo real, que é só cliente: o mesmo `WebsiteHeader`, sem
// lápis e sem link. Compara a faixa da identidade (até 600 px, antes da coluna do lápis): na captura, a
// caixa do cabeçalho; no quadro, a mesma caixa a partir do ícone e do topo do "online".
const PANEL_SITE = SITES[0];
const PANEL_SHARE = {
  shareId: '00000000-0000-4000-8000-000000000301',
  slug: 'loja-exemplo',
  shareType: 1,
  websiteId: PANEL_SITE.id,
  parameters: { realtime: true },
  token: 'visual-compare-share-token',
};
const HEADER_FRAME = { 375: { x: 16, y: 80 }, 768: { x: 24, y: 88 }, 1440: { x: 264, y: 88 } };

function panelApi(path, method) {
  if (path === `/api/share/${PANEL_SHARE.slug}`) return PANEL_SHARE;
  if (path === `/api/websites/${PANEL_SITE.id}/active`) return { visitors: 12 };
  return sitesApi({})(path, method);
}

const PANEL_SCREENS = {
  'cabecalho-identidade': {
    image: 'l8-3-tempo-real-dados',
    path: `/share/${PANEL_SHARE.slug}/realtime`,
    // O conteúdo do Tempo real fica carregando: só o cabeçalho entra na comparação.
    waitUntil: 'domcontentloaded',
    ready: async page => {
      await page.getByRole('heading', { name: PANEL_SITE.name }).waitFor();
      await page.getByText('12 online').waitFor();
    },
    crop: async page => {
      const box = await page.locator('header:has(h2)').first().boundingBox();
      const width = Math.min(Math.floor(box.width) - 52, 600);
      const height = Math.ceil(box.height);
      const frame = HEADER_FRAME[page.viewportSize().width];
      return {
        actual: { x: Math.round(box.x), y: Math.round(box.y), width, height },
        expected: { ...frame, width, height },
      };
    },
  },
};

// UMI-33: a sidebar de Configurações com o grupo Conexões, contra o quadro L12.1 (só a sidebar, sem
// largura no nome: a sidebar fixa só existe a partir de 1024 px). Na captura, a `aside` inteira; no
// quadro, o cartão de 240 × 900 a partir de (48, 132). O "Voltar" fica no app (decisão 8 da UMI-30),
// mesmo sem aparecer no quadro. As UMI-34, 35 e 36 acrescentam aqui as telas MCP, SDKs e API.
const CONNECTIONS_LOGIN = { ...LOGIN, username: 'Adriano' };
const SIDEBAR_FRAME = { x: 48, y: 132 };

function connectionsApi(path, method, screen = {}) {
  if (path === '/api/auth/verify') return CONNECTIONS_LOGIN;
  // UMI-34: "Gerar chave" da página MCP. A chave falsa dos quadros, nunca uma de verdade.
  if (path === '/api/me/api-keys' && method === 'POST') {
    return { id: 'mcp-key', name: 'MCP · 17/12/2026', key: screen.mcpKey ?? MCP_KEY };
  }
  if (path === '/api/me') return { user: CONNECTIONS_LOGIN, authType: 'session' };
  return usersApi(path, method);
}

const CONNECTIONS_SIDEBAR = {
  path: '/settings/connections/mcp',
  image: (_viewport, theme) => `l12-1-sidebar-${THEME_SUFFIX[theme]}`,
  viewports: [{ width: 1440, height: 900 }],
  ready: page => page.getByRole('heading', { name: 'MCP', exact: true }).waitFor(),
  crop: async page => {
    const box = await page.locator('aside').first().boundingBox();
    const size = { width: Math.round(box.width), height: Math.round(box.height) };
    return {
      actual: { x: Math.round(box.x), y: Math.round(box.y), ...size },
      expected: { ...SIDEBAR_FRAME, ...size },
    };
  },
};

// Falha conhecida: `sidebar-1440-dark` fica abaixo de 95% (91,39% na UMI-33) porque o "Voltar" desloca a
// lista uma linha para baixo e, no escuro, o destaque do item ativo deslocado pesa mais. É a decisão 8,
// não um defeito: a `sidebar-sem-voltar` mostra o resto da sidebar (98% nos dois temas). Ao rodar a
// suíte para as telas novas, use `--only` com elas.
const BACK_ITEM = 'aside nav > div > div:first-child:has(a[href$="/websites"])';

// UMI-34: a página MCP (L12.1). Os quadros de 1440 e 768 estão em 1x e o de 375 em 2x; o quadro
// "Estados e abas" (1x) tem os outros estados e abas, comparados cartão a cartão na janela de 1440.
// O endereço do `next dev` e a data do nome da chave são trocados pelo exemplo dos quadros
// ("https://analytics.exemplo.com.br" e "MCP · Claude"), para medir o layout e não o dado.
// O estado `desligado` precisa do servidor sem MCP_ENABLED: rode-o à parte com `--only desligado`;
// as outras telas, com MCP_ENABLED=1.
const MCP_PATH = '/settings/connections/mcp';
const MCP_KEY = `umami_${'x'.repeat(28)}`;
const MCP_KEY_SHORT = `umami_${'x'.repeat(12)}`;
const MCP_STATES = (_viewport, theme) => `l12-1-estados-e-abas-${THEME_SUFFIX[theme]}`;
const MCP_WIDE = [{ width: 1440, height: 1700 }];

async function showMcpExample(page) {
  await page.evaluate(origin => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      node.nodeValue = node.nodeValue
        .replaceAll(origin, 'https://analytics.exemplo.com.br')
        .replace(/MCP · \d{1,2}\/\d{1,2}\/\d{4}/, 'MCP · Claude');
    }
  }, new URL(baseUrl).origin);
}

// Gera a chave (a resposta vem do connectionsApi) e abre a aba, pelo nome, nas abas ou no Select.
async function generateMcpKey(page, tab) {
  await page.getByRole('heading', { name: 'Gere uma chave para o MCP' }).waitFor();
  await page.getByRole('button', { name: 'Gerar chave' }).click();
  await page.getByText('Ela já está no passo 2.').waitFor();
  if (tab) await page.getByRole('tab', { name: tab, exact: true }).click();
  await showMcpExample(page);
}

const mcpStepCard = (page, name) =>
  page.locator('[data-slot="panel"]').filter({ has: page.getByRole('heading', { name }) });

// Um cartão do quadro "Estados e abas": na captura, do topo do cartão do passo; no quadro, a caixa em `at`.
const mcpStateScreen = ({ tab, heading = 'Conecte a sua IA', at, height, mcpKey, act }) => ({
  path: MCP_PATH,
  image: MCP_STATES,
  viewports: MCP_WIDE,
  scale: 1,
  mcpKey,
  act: act ?? (page => generateMcpKey(page, tab)),
  ready: page => mcpStepCard(page, heading).waitFor(),
  crop: async page => {
    const box = await mcpStepCard(page, heading).first().boundingBox();
    const size = { width: 768, height };
    return {
      actual: { x: Math.round(box.x), y: Math.round(box.y), ...size },
      expected: { ...at, ...size },
    };
  },
});

const CONNECTIONS_SCREENS = {
  sidebar: CONNECTIONS_SIDEBAR,
  // A página com a chave criada e a aba Claude, nas três larguras.
  mcp: {
    path: MCP_PATH,
    image: 'l12-1-mcp',
    viewports: [
      { width: 375, height: 1600 },
      { width: 768, height: 1293 },
      { width: 1440, height: 1293 },
    ],
    scale: viewport => (viewport.width === 375 ? 2 : 1),
    act: page => generateMcpKey(page),
    ready: page => page.getByRole('heading', { name: 'O que a IA consegue ver' }).waitFor(),
  },
  'mcp-sem-chave': {
    ...mcpStateScreen({ at: { x: 73, y: 153 }, height: 302 }),
    act: page => page.getByRole('button', { name: 'Gerar chave' }).waitFor(),
    heading: 'Gere uma chave para o MCP',
    ready: page => mcpStepCard(page, 'Gere uma chave para o MCP').waitFor(),
    crop: async page => {
      const box = await mcpStepCard(page, 'Gere uma chave para o MCP').first().boundingBox();
      const size = { width: 768, height: 302 };
      return {
        actual: { x: Math.round(box.x), y: Math.round(box.y), ...size },
        expected: { x: 73, y: 153, ...size },
      };
    },
  },
  'mcp-claude-code': mcpStateScreen({
    tab: 'Claude Code',
    at: { x: 73, y: 591 },
    height: 368,
    mcpKey: MCP_KEY_SHORT,
  }),
  'mcp-cursor': mcpStateScreen({ tab: 'Cursor', at: { x: 913, y: 591 }, height: 333 }),
  'mcp-vs-code': mcpStateScreen({ tab: 'VS Code', at: { x: 73, y: 1095 }, height: 333 }),
  'mcp-outros': mcpStateScreen({
    tab: 'Outros',
    at: { x: 913, y: 1095 },
    height: 540,
    mcpKey: MCP_KEY_SHORT,
  }),
  // Servidor sem MCP_ENABLED: o cabeçalho e o alerta, alinhados pelo fim do alerta.
  desligado: {
    path: MCP_PATH,
    image: MCP_STATES,
    viewports: MCP_WIDE,
    scale: 1,
    ready: page => page.getByText('O MCP está desligado neste servidor').waitFor(),
    crop: async page => {
      const alert = await page
        .locator('[data-variant="warning"]')
        .filter({ hasText: 'O MCP está desligado neste servidor' })
        .boundingBox();
      const size = { width: 768, height: 150 };
      const bottom = Math.round(alert.y + alert.height);
      return {
        actual: { x: Math.round(alert.x), y: bottom - size.height, ...size },
        expected: { x: 913, y: 300 - size.height, ...size },
      };
    },
  },
  // Diagnóstico: o resto da sidebar sem o "Voltar".
  'sidebar-sem-voltar': {
    ...CONNECTIONS_SIDEBAR,
    // Confere antes de esconder: se o seletor deixar de achar o "Voltar", a medida não vale.
    act: async page => {
      await page.getByRole('heading', { name: 'MCP', exact: true }).waitFor();
      if ((await page.locator(BACK_ITEM).count()) !== 1) {
        throw new Error('sidebar-sem-voltar: o seletor do "Voltar" não achou o item');
      }
      await page.addStyleTag({ content: `${BACK_ITEM} { display: none !important; }` });
    },
  },
  // UMI-36: a página API, contra a L12.3, na altura inteira do quadro. A URL base sai da janela
  // (localhost), não de analytics.exemplo.com.br, e a nota do Access (decisão 4) não está no quadro.
  'l12-3-api': {
    path: '/settings/connections/api',
    image: (viewport, theme) => `l12-3-api-${viewport.width}-${THEME_SUFFIX[theme]}`,
    viewports: [
      { width: 375, height: 2423 },
      { width: 768, height: 2049 },
      { width: 1440, height: 2029 },
    ],
    // Só o quadro de 375 foi exportado em 2x.
    scale: viewport => (viewport.width === 375 ? 2 : 1),
    ready: page => page.getByRole('heading', { name: 'Rotas mais usadas' }).waitFor(),
  },
};

// Diagnóstico da UMI-36: a página API sem o que a decisão 4 acrescentou ao quadro (a nota do Access e
// as duas linhas de cabeçalho do `curl`) e com os textos de exemplo do quadro (domínio e chave).
CONNECTIONS_SCREENS['l12-3-api-sem-nota'] = {
  ...CONNECTIONS_SCREENS['l12-3-api'],
  act: async page => {
    await page.getByRole('heading', { name: 'Rotas mais usadas' }).waitFor();
    const changed = await page.evaluate(() => {
      const note = [...document.querySelectorAll('p')].find(
        element => element.querySelector('code') && element.textContent.includes('CF-Access'),
      );
      note?.remove();
      for (const code of document.querySelectorAll('pre code, [data-slot="copyable-value"] span[title]')) {
        code.textContent = code.textContent
          .replace(
            /\s*\\\n\s+-H "CF-Access-Client-Id: <id>" \\\n\s+-H "CF-Access-Client-Secret: <secret>"/,
            '',
          )
          .replaceAll(window.location.origin, 'https://analytics.exemplo.com.br')
          .replaceAll('umami_…', 'umami_xxxxxxxxxxxx');
      }
      return !!note;
    });
    if (!changed) throw new Error('l12-3-api-sem-nota: a nota do Access não foi achada');
  },
};

// Os quadros das páginas da L12 saem em 1x em 1440 e 768, e em 2x em 375.
const L12_PAGE_SCALE = viewport => (viewport.width === 375 ? 2 : 1);

// UMI-35: a página SDKs (L12.2), com um site só, o do quadro. O script e os exemplos levam o endereço
// do `next dev`; o quadro, o de exemplo. Só esse texto é trocado, para a quebra de linha ser a mesma.
const SDKS_SITE = {
  id: 'a1b2c3d4-0000-4000-8000-000000000000',
  name: 'exemplo.com.br',
  domain: 'exemplo.com.br',
  createdAt: CREATED,
};

CONNECTIONS_SCREENS['l12-2-sdks'] = {
  path: '/settings/connections/sdks',
  image: 'l12-2-sdks',
  scale: L12_PAGE_SCALE,
  // A janela tem a altura do quadro: a captura é só da janela.
  viewports: [
    { width: 375, height: 2562 },
    { width: 768, height: 2030 },
    { width: 1440, height: 2030 },
  ],
  api: {
    '/api/users/*/websites*': json(200, paged([SDKS_SITE])),
    [`/api/websites/${SDKS_SITE.id}`]: json(200, SDKS_SITE),
  },
  act: async page => {
    const codes = page.locator('[data-slot="code-block"] code');
    await codes.first().waitFor();
    await codes.evaluateAll((elements, origin) => {
      for (const element of elements) {
        element.textContent = element.textContent.replaceAll(
          origin,
          'https://analytics.exemplo.com.br',
        );
      }
    }, new URL(baseUrl).origin);
  },
  ready: page => page.getByText('exemplo.com.br', { exact: true }).first().waitFor(),
};

const SUITES = {
  painel: {
    designDir: join(root, 'design', 'l8-painel-do-site'),
    scale: 2,
    screens: PANEL_SCREENS,
    auth: null,
    routes: page =>
      Promise.all([
        page.route('**/icons.duckduckgo.com/**', route => route.abort()),
        page.route('**/api/**', route => {
          const request = route.request();
          const path = new URL(request.url()).pathname;
          if (path.startsWith('/api/realtime/')) return never();
          return json(200, panelApi(path, request.method()))(route);
        }),
      ]),
  },
  sites: {
    designDir: join(root, 'design', 'l7-sites'),
    scale: 2,
    screens: SITES_SCREENS,
    auth: 'visual-compare-token',
    routes: (page, screen) =>
      Promise.all([
        // O favicon dos domínios de exemplo não existe: vale a inicial, como no quadro.
        page.route('**/icons.duckduckgo.com/**', route => route.abort()),
        page.route('**/api/**', route => {
          const request = route.request();
          const path = new URL(request.url()).pathname;
          // Carregando: a lista de sites não responde.
          if (screen.sites?.websites === null && path.endsWith('/websites')) return never();
          const body = sitesApi(screen.sites ?? {})(path, request.method());
          return json(200, body)(route);
        }),
      ]),
  },
  'magic-link': {
    designDir: join(root, 'design', 'l6-autenticacao'),
    scale: 2,
    screens: MAGIC_LINK_SCREENS,
    auth: null,
    routes: page =>
      page.route(
        '**/api/auth/verify',
        json(401, { error: { message: 'Unauthorized', status: 401 } }),
      ),
  },
  usuarios: {
    designDir: join(root, 'design', 'umi-4-6-usuarios'),
    screens: USERS_SCREENS,
    // Qualquer token serve: a API inteira é simulada e não vê o valor.
    auth: 'visual-compare-token',
    routes: page =>
      page.route('**/api/**', route => {
        const request = route.request();
        const body = usersApi(new URL(request.url()).pathname, request.method());
        return json(200, body)(route);
      }),
  },
  conexoes: {
    designDir: join(root, 'design', 'l12-conexoes'),
    scale: 2,
    screens: CONNECTIONS_SCREENS,
    auth: 'visual-compare-token',
    routes: (page, screen) =>
      page.route('**/api/**', route => {
        const request = route.request();
        const body = connectionsApi(new URL(request.url()).pathname, request.method(), screen);
        return json(200, body)(route);
      }),
  },
};

// Quadros exportados em 2x: as medidas continuam em px da tela.
const L3_MODAL = { dir: 'l3-sobreposicoes', image: 'l3-2-modal-confirmacao', scale: 2 };
const L3_MENU = { dir: 'l3-sobreposicoes', image: 'l3-3-menu-tooltip-gaveta' };
const L4_FILTERS = { dir: 'l4-componentes-analytics', image: 'l4-2-periodo-filtros' };
const L4_MAP = { dir: 'l4-componentes-analytics', image: 'l4-3-mapa-metricas-online' };
const L4_CHARTS = { dir: 'l4-componentes-analytics', image: 'l4-1-paleta-graficos' };
const L5_PARTS = { dir: 'l5-shell', image: 'l5-2-componentes' };
const L5_MENUS = { dir: 'l5-shell', image: 'l5-2-barra-e-menus' };
const L12_PARTS = { dir: 'l12-conexoes', image: 'l12-componentes', scale: 2 };
// Estados globais da L5.3: cada painel de 636 × 400.
const L5_STATES = { dir: 'l5-shell', image: 'l5-3-estados', width: 636, height: 400 };
const L4_FILTERS_PHONE = { ...L4_FILTERS, image: 'l4-2-periodo-filtros-375', scale: 2 };

// Cada bloco da galeria (`data-gallery`) e onde ele fica no quadro do layout, sem a borda tracejada que
// o FigCraft desenha em volta do conjunto. `darkY`: quando o quadro escuro tem outra altura.
const COMPONENTS = {
  'erro-na-pagina': { ...L5_STATES, x: 73, y: 177 },
  'erro-sem-codigo': { ...L5_STATES, x: 73, y: 755 },
  'aviso-de-versao': { ...L5_STATES, x: 73, y: 1333, width: 1296, height: 160 },
  botao: { image: 'l1-1-botao', x: 25, y: 79, width: 1056, height: 536 },
  'botao-de-icone': { image: 'l1-1-botao', x: 25, y: 743, width: 300, height: 352 },
  campo: { image: 'l1-2-campos', x: 25, y: 97, width: 1272, height: 416 },
  'campo-de-formulario': { image: 'l1-2-campos', x: 25, y: 641, width: 640, height: 146 },
  checkbox: { image: 'l1-3-selecao', x: 25, y: 79, width: 720, height: 146 },
  switch: { image: 'l1-3-selecao', x: 25, y: 353, width: 800, height: 106 },
  segmento: { image: 'l1-3-selecao', x: 25, y: 605, width: 544, height: 76 },
  segmentado: { image: 'l1-3-selecao', x: 25, y: 697, width: 248, height: 36 },
  selo: { image: 'l1-4-indicadores', x: 25, y: 97, width: 600, height: 68 },
  tag: { image: 'l1-4-indicadores', x: 25, y: 395, width: 264, height: 72 },
  'luz-de-status': { image: 'l1-4-indicadores', x: 25, y: 687, width: 800, height: 64 },
  avatar: { image: 'l1-4-indicadores', x: 25, y: 897, width: 172, height: 128 },
  variacao: { image: 'l1-4-indicadores', x: 25, y: 181, width: 496, height: 68 },
  cartao: { dir: 'l2-superficies', image: 'l2-1-cartoes', x: 24, y: 96, width: 1296, height: 316 },
  'cartao-de-metrica': {
    dir: 'l2-superficies',
    image: 'l2-1-cartoes',
    x: 20,
    y: 552,
    width: 1304,
    height: 142,
  },
  ordenacao: {
    dir: 'l2-superficies',
    image: 'l2-2-tabelas',
    x: 24,
    y: 492,
    width: 372,
    height: 36,
  },
  'troca-de-visao': {
    dir: 'l2-superficies',
    image: 'l2-2-tabelas',
    x: 464,
    y: 502,
    width: 344,
    height: 36,
  },
  tabela: { dir: 'l2-superficies', image: 'l2-2-tabelas', x: 48, y: 946, width: 849, height: 278 },
  'cartao-de-linha': {
    dir: 'l2-superficies',
    image: 'l2-2-tabelas',
    x: 904,
    y: 502,
    width: 416,
    height: 116,
  },
  'linha-de-lista': {
    dir: 'l2-superficies',
    image: 'l2-2-tabelas',
    x: 24,
    y: 96,
    width: 636,
    height: 72,
  },
  lista: { dir: 'l2-superficies', image: 'l2-2-tabelas', x: 684, y: 96, width: 636, height: 208 },
  abas: { dir: 'l2-superficies', image: 'l2-3-estados', x: 24, y: 104, width: 1296, height: 104 },
  'rotulo-e-valor': {
    dir: 'l2-superficies',
    image: 'l2-3-estados',
    x: 24,
    y: 334,
    width: 1296,
    height: 148,
  },
  'estados-vazios': {
    dir: 'l2-superficies',
    image: 'l2-3-estados',
    x: 24,
    y: 626,
    width: 1296,
    height: 360,
  },
  skeleton: {
    dir: 'l2-superficies',
    image: 'l2-3-estados',
    x: 24,
    y: 1120,
    width: 1296,
    height: 726,
  },
  modal: { ...L3_MODAL, x: 73, y: 153, width: 1296, height: 951 },
  'modal-no-fundo': { ...L3_MODAL, x: 73, y: 1239, width: 1296, height: 480 },
  'barra-de-progresso': { ...L3_MODAL, x: 73, y: 2371, width: 504, height: 12 },
  'modal-enviando': { ...L3_MODAL, x: 73, y: 2427, width: 824, height: 289 },
  'modal-com-erro': { ...L3_MODAL, x: 921, y: 2427, width: 400, height: 371 },
  'modal-com-progresso': { ...L3_MODAL, x: 497, y: 2847, width: 400, height: 229 },
  'painel-inferior': { ...L3_MODAL, x: 73, y: 3267, width: 375, height: 321 },
  'painel-inferior-na-tela': { ...L3_MODAL, x: 73, y: 3637, width: 375, height: 640 },
  'modal-tela-cheia': { ...L3_MODAL, x: 871, y: 3637, width: 375, height: 640 },
  confirmacao: { ...L3_MODAL, x: 73, y: 1873, width: 1248, height: 312 },
  'confirmacao-enviando': { ...L3_MODAL, x: 73, y: 2847, width: 400, height: 242 },
  'confirmacao-no-celular': { ...L3_MODAL, x: 472, y: 3343, width: 375, height: 246 },
  'confirmacao-na-tela': { ...L3_MODAL, x: 472, y: 3637, width: 375, height: 640 },
  // Do modal de filtros, só o cabeçalho e o rodapé: o conteúdo é da E0.6.
  'modal-cabecalho': { ...L4_FILTERS, x: 320, y: 1925, darkY: 1917, width: 800, height: 64 },
  'modal-rodape': { ...L4_FILTERS, x: 320, y: 2470, darkY: 2462, width: 800, height: 76 },
  'modal-compacto-cabecalho': { ...L4_FILTERS_PHONE, x: 471, y: 82, width: 375, height: 104 },
  'modal-compacto-rodape': { ...L4_FILTERS_PHONE, x: 471, y: 816, width: 375, height: 77 },
  'modal-compacto-rodape-inteiro': {
    ...L4_FILTERS_PHONE,
    x: 48,
    y: 816,
    width: 375,
    height: 77,
  },
  'chips-de-filtro': { ...L4_FILTERS, x: 73, y: 1640, darkY: 1632, width: 1298, height: 66 },
  'chips-de-filtro-no-celular': { ...L4_FILTERS_PHONE, x: 911, y: 147, width: 341, height: 144 },
  'modal-de-filtros': { ...L4_FILTERS, x: 320, y: 1925, darkY: 1917, width: 800, height: 621 },
  'modal-de-filtros-no-celular': {
    ...L4_FILTERS_PHONE,
    x: 471,
    y: 82,
    width: 375,
    height: 812,
  },
  alerta: {
    dir: 'l3-sobreposicoes',
    image: 'l3-1-alerta-toast',
    x: 73,
    y: 153,
    width: 1294,
    height: 156,
  },
  'aviso-de-atualizacao': {
    dir: 'l3-sobreposicoes',
    image: 'l3-1-alerta-toast',
    x: 420,
    y: 389,
    width: 600,
    height: 110,
  },
  toast: {
    dir: 'l3-sobreposicoes',
    image: 'l3-1-alerta-toast',
    x: 73,
    y: 677,
    width: 784,
    height: 58,
  },
  'itens-de-menu': { ...L3_MENU, x: 73, y: 153, width: 688, height: 152 },
  menus: { ...L3_MENU, x: 73, y: 353, width: 972, height: 176 },
  'tooltip-e-popover': { ...L3_MENU, x: 73, y: 706, width: 888, height: 188 },
  gaveta: { ...L3_MENU, x: 73, y: 1046, width: 375, height: 560 },
  'icones-de-menu': { ...L3_MENU, x: 73, y: 1734, width: 304, height: 16 },
  // L12: o valor copiável nas duas variantes, dentro da tracejada; o bloco e o passo com 4 px de folga.
  'valor-copiavel': { ...L12_PARTS, x: 73, y: 152, width: 1048, height: 78 },
  'bloco-de-codigo': { ...L12_PARTS, x: 69, y: 257, width: 568, height: 127 },
  'passo-de-conexao': { ...L12_PARTS, x: 69, y: 408, width: 500, height: 52 },
  'cartao-do-usuario': { ...L5_PARTS, x: 685, y: 191, width: 208, height: 210 },
  'menu-do-usuario': { ...L5_MENUS, x: 729, y: 865, width: 424, height: 304 },
  'menu-do-time': { ...L5_MENUS, x: 73, y: 863, width: 280, height: 184 },
  'paleta-dos-graficos': {
    dir: 'l4-componentes-analytics',
    image: 'l4-1-paleta-graficos',
    x: 73,
    y: 153,
    width: 1294,
    height: 127,
  },
  'tooltip-dos-graficos': {
    dir: 'l4-componentes-analytics',
    image: 'l4-1-paleta-graficos',
    x: 73,
    y: 1095,
    width: 494,
    height: 56,
  },
  mapa: { ...L4_MAP, x: 73, y: 1563, darkY: 1561, width: 728, height: 401 },
  'mapa-compacto': {
    ...L4_MAP,
    image: 'l4-3-mapa-metricas-online-375',
    scale: 2,
    x: 505,
    y: 152,
    width: 311,
    height: 190,
  },
  // O skeleton do quadro é mais baixo que a proporção do mapa, que é a que vale.
  'barra-de-metricas': { ...L4_MAP, x: 73, y: 213, width: 1294, height: 132 },
  'barra-sem-comparacao': { ...L4_MAP, x: 73, y: 411, width: 1294, height: 104 },
  'barra-com-selecao': { ...L4_MAP, x: 73, y: 581, width: 1294, height: 132 },
  'barra-carregando': { ...L4_MAP, x: 73, y: 779, width: 1294, height: 132 },
  'barra-atualizando': { ...L4_MAP, x: 73, y: 977, width: 1294, height: 132 },
  // Com 4 px de folga em volta. No quadro escuro as duas cápsulas ficam uma embaixo da outra.
  'indicador-online': {
    ...L4_MAP,
    x: 86,
    y: 1276,
    darkX: 69,
    darkY: 1259,
    width: 104,
    height: 32,
  },
  'indicador-online-hover': {
    ...L4_MAP,
    x: 198,
    y: 1276,
    darkX: 69,
    darkY: 1291,
    width: 104,
    height: 32,
  },
  'barra-no-celular': {
    ...L4_MAP,
    image: 'l4-3-mapa-metricas-online-375',
    scale: 2,
    x: 65,
    y: 139,
    width: 342,
    height: 400,
  },
  'indicador-online-no-celular': {
    ...L4_MAP,
    image: 'l4-3-mapa-metricas-online-375',
    scale: 2,
    x: 310,
    y: 99,
    width: 96,
    height: 24,
  },
  'mapa-carregando': { ...L4_MAP, x: 849, y: 1637, darkY: 1635, width: 408, height: 170 },
  // Online agora (E0.6.10): o mapa neutro com o tooltip do Brasil, o painel, os marcadores e as linhas.
  'mapa-online': { ...L4_MAP, x: 73, y: 2151, darkY: 2149, width: 728, height: 413 },
  'painel-online': { ...L4_MAP, x: 849, y: 2151, darkY: 2149, width: 520, height: 664 },
  'marcador-online': { ...L4_MAP, x: 86, y: 2889, darkX: 85, darkY: 2887, width: 140, height: 28 },
  'linha-de-visitante-online': {
    ...L4_MAP,
    x: 795,
    y: 2890,
    darkX: 794,
    darkY: 2887,
    width: 488,
    height: 178,
  },
  'mapa-online-no-celular': {
    ...L4_MAP,
    image: 'l4-3-mapa-metricas-online-375',
    scale: 2,
    x: 1075,
    y: 168,
    width: 311,
    height: 202,
  },
  'painel-online-no-celular': {
    ...L4_MAP,
    image: 'l4-3-mapa-metricas-online-375',
    scale: 2,
    x: 1058,
    y: 404,
    width: 341,
    height: 681,
  },
  rosca: { ...L4_CHARTS, x: 73, y: 1542, width: 382, height: 140 },
  'barras-horizontais': { ...L4_CHARTS, x: 529, y: 1556, width: 300, height: 144 },
  minigrafico: { ...L4_CHARTS, x: 1229, y: 1553, width: 88, height: 24 },
  'minigrafico-em-queda': { ...L4_CHARTS, x: 1242, y: 1601, width: 88, height: 24 },
  'minigrafico-carregando': { ...L4_CHARTS, x: 1223, y: 1650, width: 88, height: 24 },
  'trafego-semanal': { ...L4_MAP, x: 73, y: 3431, darkY: 3423, width: 416, height: 128 },
  // No celular vale a L8.1: os sete dias e a largura toda do cartão.
  'trafego-semanal-no-celular': {
    dir: 'l8-painel-do-site',
    image: 'l8-1-visao-geral-dados-375',
    scale: 2,
    x: 33,
    y: 3610,
    width: 309,
    height: 142,
  },
  'trafego-semanal-carregando': {
    ...L4_MAP,
    x: 513,
    y: 3431,
    darkY: 3423,
    width: 416,
    height: 128,
  },
  'grafico-principal': {
    dir: 'l4-componentes-analytics',
    image: 'l4-1-paleta-graficos',
    x: 73,
    y: 451,
    width: 1294,
    height: 454,
  },
  comparacao: {
    dir: 'l4-componentes-analytics',
    image: 'l4-1-paleta-graficos',
    x: 757,
    y: 1075,
    width: 610,
    height: 276,
  },
  'estados-do-grafico': {
    dir: 'l4-componentes-analytics',
    image: 'l4-1-paleta-graficos',
    x: 73,
    y: 1880,
    width: 854,
    height: 300,
  },
  periodo: { ...L4_FILTERS, x: 73, y: 179, width: 930, height: 483 },
  // No celular vale a tela da L8.1: largura toda e rótulo no centro.
  'periodo-compacto': {
    dir: 'l8-painel-do-site',
    image: 'l8-1-visao-geral-dados-375',
    scale: 2,
    x: 16,
    y: 176,
    width: 343,
    height: 36,
  },
  calendario: { ...L4_FILTERS, x: 73, y: 950, darkY: 942, width: 252, height: 268 },
  'periodo-personalizado': { ...L4_FILTERS, x: 374, y: 916, darkY: 908, width: 600, height: 518 },
  'periodo-personalizado-no-celular': {
    ...L4_FILTERS_PHONE,
    x: 48,
    y: 82,
    width: 375,
    height: 812,
    isPhone: true,
  },
  // Painel de autenticação (L6): o quadro do componente e o painel no login de 1440.
  'painel-de-autenticacao': {
    dir: 'l6-autenticacao',
    image: 'l6-painel',
    scale: 2,
    x: 0,
    y: 0,
    width: 792,
    height: 964,
  },
  'painel-de-autenticacao-na-tela': {
    dir: 'l6-autenticacao',
    image: 'l6-1-login-1440',
    scale: 2,
    x: 0,
    y: 0,
    width: 728,
    height: 900,
  },
};
// Largura da janela dos blocos com `isPhone`, para valer a forma do celular.
const PHONE_WINDOW = 480;
// Cada componente do bloco, para achar o pior.
const CELLS = ':scope > * > :not(form), :scope form > *';
const FRAME_BORDER = 2;
// O anel de foco passa 4 px do componente.
const CELL_MARGIN = 5;
const THEME_SUFFIX = { light: 'claro', dark: 'escuro' };

function cropPng(source, { x, y, width, height }) {
  const target = new PNG({ width, height });
  PNG.bitblt(source, target, x, y, width, height, 0, 0);
  return target;
}

function similarity(actual, expected, diff) {
  const { width, height } = expected;
  const different = pixelmatch(actual.data, expected.data, diff?.data, width, height, {
    threshold: 0.1,
  });
  return 100 * (1 - different / (width * height));
}

// Estado da galeria (`data-state`, no botão ou em volta do campo) → pseudoclasses forçadas.
const FORCED_STATES = {
  hover: ['hover'],
  active: ['hover', 'active'],
  'focus-visible': ['focus-visible'],
};
const FORCED_FIELD_STATES = [
  ['[data-state="hover"] :is([data-slot="input-group"], [data-slot="select-trigger"])', 'hover'],
  ['[data-state="focus"] [data-slot="input-group"]', 'focus-within'],
  ['[data-state="focus"] [data-slot="select-trigger"]', 'focus-visible'],
  ['[data-state="hover"] :is([data-slot="checkbox"], [data-slot="switch"])', 'hover'],
  ['[data-state="focus"] :is([data-slot="checkbox"], [data-slot="switch"])', 'focus-visible'],
  ['[data-state="hover"] [data-slot="tag"]', 'hover'],
  ['[data-state="hover"] [data-slot="filter-chip-remove"]', 'hover'],
  ['[data-slot="filter-field"][title="Cidade"]', 'hover'],
  ['[data-state="hover"] > [role="button"]', 'hover'],
  ['[data-state="focus"] > [role="button"]', 'focus-visible'],
  ['[data-state="hover"] > a', 'hover'],
  ['[data-state="hover"] > button[aria-pressed]', 'hover'],
  ['[data-state="hover"][data-list-row] > * > :last-child > *', 'hover'],
  ['[data-list] > * > :last-child > :nth-child(2)', 'hover'],
  ['[data-gallery="trafego-semanal"] [aria-label^="Terça-feira · 14h"]', 'hover'],
  ['[data-state="hover"] [data-day="2026-12-08"] > button', 'hover'],
  ['[data-state="hover"] [data-slot="tabs-trigger"]', 'hover'],
  ['[data-state="focus"] [data-slot="tabs-trigger"]', 'focus-visible'],
  ['[data-state="hover"] [data-slot="toggle-group-item"]:not([data-pressed])', 'hover'],
];

// Força os estados pelo protocolo do navegador, todos ao mesmo tempo.
async function forceStates(page) {
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root: documentNode } = await session.send('DOM.getDocument');

  const targets = [
    ...Object.entries(FORCED_STATES).map(([state, forced]) => [
      `button[data-state="${state}"]`,
      forced,
    ]),
    ...FORCED_FIELD_STATES.map(([selector, state]) => [selector, [state]]),
  ];

  for (const [selector, forcedPseudoClasses] of targets) {
    const { nodeIds } = await session.send('DOM.querySelectorAll', {
      nodeId: documentNode.nodeId,
      selector,
    });
    for (const nodeId of nodeIds) {
      await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
    }
  }
}

// Recorte em px da tela → px da imagem.
const scaled = (box, scale) =>
  Object.fromEntries(Object.entries(box).map(([key, value]) => [key, value * scale]));

async function compareComponents(browser, theme, scale, isPhone = false) {
  const components = Object.entries(COMPONENTS).filter(
    ([name, component]) =>
      (component.scale ?? 1) === scale &&
      (component.isPhone ?? false) === isPhone &&
      (!only || only.includes(name)),
  );
  if (!components.length) return [];

  const context = await browser.newContext({
    viewport: { width: isPhone ? PHONE_WINDOW : 1440, height: 11000 / scale },
    deviceScaleFactor: scale,
    colorScheme: theme,
    reducedMotion: 'reduce',
  });
  await context.addInitScript(value => {
    localStorage.setItem('umami.theme', JSON.stringify(value));
    localStorage.setItem('umami.locale', JSON.stringify('pt-BR'));
  }, theme);

  const page = await context.newPage();
  const response = await page.goto(`${baseUrl}/galeria`, { waitUntil: 'networkidle' });
  if (!response?.ok()) {
    const message = `componentes: ${baseUrl}/galeria não abriu (ela só existe no pnpm dev)`;
    if (onlySuite === 'componentes') throw new Error(message);
    console.log(`PULO ${message}`);
    await context.close();
    return [];
  }
  // O spinner fica parado em três quartos de volta, como no layout (a volta tem 40π).
  await page.addStyleTag({
    content: `nextjs-portal { display: none !important; }
      .zen-spinner-svg { animation: none !important; transform: rotate(-90deg); }
      .zen-spinner-fill { animation: none !important; stroke-dasharray: 94 126 !important; }`,
  });
  await page.evaluate(() => document.fonts.ready);
  await forceStates(page);
  await page.waitForTimeout(400);

  const rows = [];

  for (const [name, component] of components) {
    const { dir = 'l1-componentes', image, darkX, darkY, width, height } = component;
    const x = theme === 'dark' ? (darkX ?? component.x) : component.x;
    const y = theme === 'dark' ? (darkY ?? component.y) : component.y;
    const frame = { x, y, width, height };
    const key = `${name}-${theme}`;
    const block = page.locator(`[data-gallery="${name}"]`);
    // Na página inteira: o bloco pode estar fora da janela.
    const origin = await block.evaluate(element => {
      const box = element.getBoundingClientRect();
      return { x: box.x + window.scrollX, y: box.y + window.scrollY };
    });
    const cells = await block.locator(CELLS).evaluateAll((elements, margin) => {
      const parent = elements[0].closest('[data-gallery]').getBoundingClientRect();
      return elements.map(element => {
        const box = element.getBoundingClientRect();
        return {
          x: Math.max(0, Math.round(box.x - parent.x) - margin),
          y: Math.max(0, Math.round(box.y - parent.y) - margin),
          width: Math.round(box.width) + 2 * margin,
          height: Math.round(box.height) + 2 * margin,
        };
      });
    }, CELL_MARGIN);

    const file = join(outDir, `${key}.png`);
    const inner = {
      x: FRAME_BORDER,
      y: FRAME_BORDER,
      width: frame.width - 2 * FRAME_BORDER,
      height: frame.height - 2 * FRAME_BORDER,
    };
    const shot = await page.screenshot({
      clip: { x: origin.x, y: origin.y, width: frame.width, height: frame.height },
      fullPage: true,
      animations: 'disabled',
      caret: 'hide',
    });
    const actual = PNG.sync.read(shot);
    const expected = cropPng(
      PNG.sync.read(readFileSync(join(root, 'design', dir, `${image}-${THEME_SUFFIX[theme]}.png`))),
      scaled(frame, scale),
    );
    writeFileSync(file, PNG.sync.write(actual));
    writeFileSync(join(outDir, `${key}-layout.png`), PNG.sync.write(expected));

    const innerArea = scaled(inner, scale);
    const diff = new PNG({ width: innerArea.width, height: innerArea.height });
    const score = similarity(cropPng(actual, innerArea), cropPng(expected, innerArea), diff);
    writeFileSync(join(outDir, `${key}-diff.png`), PNG.sync.write(diff));

    const scores = cells.map((box, index) => {
      const cell = scaled(
        {
          ...box,
          width: Math.min(box.width, frame.width - box.x),
          height: Math.min(box.height, frame.height - box.y),
        },
        scale,
      );
      return { index, score: similarity(cropPng(actual, cell), cropPng(expected, cell)) };
    });
    const worst = scores.reduce((a, b) => (b.score < a.score ? b : a));

    rows.push({ key: `componentes/${key}`, score, worst, cells: scores });
    console.log(
      `${score >= THRESHOLD ? 'ok  ' : 'FAIL'} componentes/${key} ${score.toFixed(2)}% ` +
        `(pior: item ${worst.index + 1}, ${worst.score.toFixed(2)}%)`,
    );
  }

  await context.close();

  return rows;
}

// `crop`: compara só a faixa de cima, com essa altura (em px da imagem), da captura e do quadro. Com
// `actual` e `expected`, compara uma caixa de cada um (o mesmo cartão em lugares diferentes); com
// `board`, só o cartão (`card`, na captura) contra o mesmo retângulo do quadro.
function compare(actualPath, expectedPath, diffPath, crop) {
  const top = image => cropPng(image, { x: 0, y: 0, width: image.width, height: crop.height });
  let actual = PNG.sync.read(readFileSync(actualPath));
  let expected = PNG.sync.read(readFileSync(expectedPath));

  if (crop?.board) {
    // O cartão: o tamanho do quadro, a partir do canto do cartão na captura. Com `shift`, a captura
    // abaixo de `at` vem `by` px acima (em px da imagem).
    const { at = crop.board.height, by = 0 } = crop.shift ?? {};
    const area = { ...crop.board, x: crop.card.x, y: crop.card.y };
    const cropped = cropPng(actual, { ...area, height: at });
    const rest = cropPng(actual, { ...area, y: area.y + at - by, height: area.height - at });
    actual = new PNG({ width: area.width, height: area.height });
    PNG.bitblt(cropped, actual, 0, 0, area.width, at, 0, 0);
    PNG.bitblt(rest, actual, 0, 0, area.width, area.height - at, 0, at);
    expected = cropPng(expected, crop.board);
  } else if (crop?.actual) {
    actual = cropPng(actual, crop.actual);
    expected = cropPng(expected, crop.expected);
  } else if (crop) {
    actual = top(actual);
    expected = top(expected);
  }

  if (actual.width !== expected.width || actual.height !== expected.height) {
    throw new Error(
      `${actualPath}: ${actual.width}x${actual.height} ≠ ${expected.width}x${expected.height}`,
    );
  }

  const { width, height } = expected;
  const diff = new PNG({ width, height });
  const different = pixelmatch(actual.data, expected.data, diff.data, width, height, {
    threshold: 0.1,
  });

  writeFileSync(diffPath, PNG.sync.write(diff));

  return 100 * (1 - different / (width * height));
}

// A escala do quadro: a da tela (um número ou uma função da janela), senão a da suíte.
const scaleOf = (suite, screen, viewport) =>
  (typeof screen.scale === 'function' ? screen.scale(viewport) : screen.scale) ?? suite.scale ?? 1;

async function capture(browser, suite, name, screen, viewport, theme) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: scaleOf(suite, screen, viewport),
    colorScheme: theme,
    locale: 'pt-BR',
    reducedMotion: 'reduce',
  });

  // O app lê o tema e o idioma do localStorage, como depois de escolher nas configurações.
  await context.addInitScript(
    ([themeValue, authValue, storage]) => {
      for (const [key, value] of Object.entries(storage)) {
        localStorage.setItem(key, JSON.stringify(value));
      }
      localStorage.setItem('umami.theme', JSON.stringify(themeValue));
      localStorage.setItem('umami.locale', JSON.stringify('pt-BR'));
      if (authValue) {
        localStorage.setItem('umami.auth', JSON.stringify(authValue));
      } else {
        localStorage.removeItem('umami.auth');
      }
    },
    [theme, suite.auth, screen.storage ?? {}],
  );

  // O que a tela anterior deixou no sessionStorage, como o partial token do 2FA.
  if (screen.session) {
    await context.addInitScript(values => {
      for (const [key, value] of Object.entries(values)) sessionStorage.setItem(key, value);
    }, screen.session);
  }

  const page = await context.newPage();

  await suite.routes(page, screen);
  for (const [path, handler] of Object.entries(screen.api ?? {})) {
    await page.route(`**${path}`, handler);
  }

  // Uma tela com pedido pendente (carregando) nunca chega a networkidle.
  await page.goto(`${baseUrl}${screen.path}`, { waitUntil: screen.waitUntil ?? 'networkidle' });
  // O indicador do `next dev` não existe em produção nem no layout.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  for (const selector of screen.hide ?? []) {
    await page.addStyleTag({ content: `${selector} { display: none !important; }` });
  }
  await page.evaluate(() => document.fonts.ready);
  await screen.act?.(page);
  await screen.ready(page);

  if (screen.blur) {
    await page.evaluate(() => document.activeElement?.blur());
  }

  await page.mouse.move(0, 0);
  // Deixa transições e o carregamento da fonte assentarem.
  await page.waitForTimeout(400);

  const file = join(outDir, `${name}-${viewport.width}-${theme}.png`);
  const crop = await screen.crop?.(page);
  await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
  await context.close();

  const scale = scaleOf(suite, screen, viewport);
  if (crop?.board) {
    const card = { x: Math.round(crop.card.x * scale), y: Math.round(crop.card.y * scale) };
    const shift = crop.shift && { at: crop.shift.at * scale, by: crop.shift.by * scale };
    return { file, crop: { ...crop, card, shift } };
  }

  const scaleBox = box => Object.fromEntries(Object.entries(box).map(([k, v]) => [k, v * scale]));

  if (crop?.actual) {
    return { file, crop: { actual: scaleBox(crop.actual), expected: scaleBox(crop.expected) } };
  }

  return { file, crop: crop && { ...crop, height: crop.height * scale } };
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const rows = [];

  try {
    if (!onlySuite || onlySuite === 'componentes') {
      for (const theme of THEMES) {
        for (const scale of [1, 2]) rows.push(...(await compareComponents(browser, theme, scale)));
        rows.push(...(await compareComponents(browser, theme, 2, true)));
      }
    }

    if (!onlySuite || onlySuite === 'dois-fatores') {
      rows.push(...(await compareTwoFactor(browser)));
    }

    for (const [suiteName, suite] of Object.entries(SUITES)) {
      if (onlySuite && onlySuite !== suiteName) continue;

      for (const [name, screen] of Object.entries(suite.screens)) {
        if (only && !only.includes(name)) continue;

        for (const viewport of screen.viewports ?? VIEWPORTS) {
          for (const theme of screen.themes ?? THEMES) {
            const key = `${name}-${viewport.width}-${theme}`;
            // Os quadros da L6 se chamam l6-{n}-{estado}-{largura}-{claro,escuro}.png.
            // Ou o nome vem da tela, como o do quadro de componentes, que não tem largura.
            const image =
              typeof screen.image === 'function'
                ? screen.image(viewport, theme)
                : screen.image
                  ? `${screen.image}-${viewport.width}-${THEME_SUFFIX[theme]}`
                  : key;
            const actual = await capture(browser, suite, name, screen, viewport, theme);
            const score = compare(
              actual.file,
              join(suite.designDir, `${image}.png`),
              join(outDir, `${key}-diff.png`),
              actual.crop,
            );

            rows.push({ key: `${suiteName}/${key}`, score });
            console.log(
              `${score >= THRESHOLD ? 'ok  ' : 'FAIL'} ${suiteName}/${key} ${score.toFixed(2)}%`,
            );
          }
        }
      }
    }
  } finally {
    await browser.close();
  }

  const min = Math.min(...rows.map(row => row.score));
  const failed = rows.filter(row => row.score < THRESHOLD);

  console.log(
    `\n${rows.length} pares, mínimo ${min.toFixed(2)}%, ${failed.length} abaixo de ${THRESHOLD}%`,
  );
  writeFileSync(join(outDir, 'results.json'), JSON.stringify(rows, null, 2));

  process.exit(failed.length ? 1 : 0);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
