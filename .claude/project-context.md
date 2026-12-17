# Contexto técnico do projeto

Fork do Umami **v3.5.1** (`didisouzacosta/Umami`, branch `main`) rodando na Cloudflare. Caminhos relativos a `src/`, salvo indicação. As regras de negócio de cada área ficam em [`docs/`](docs/). O mapa de todas as telas fica em [`redesign/screen-map.md`](redesign/screen-map.md).

## 1. Stack

| Camada | O quê |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript (o build ignora erros de tipo: `ignoreBuildErrors`) |
| UI | `@umami/react-zen` ^0.255 (componentes sobre react-aria; tokens `--zen-*`; utilitários estilo Tailwind em `className`). Não há Tailwind instalado. Fonte Inter (`next/font`). Ícones `lucide-react` |
| Gráficos | Chart.js 4 (`components/charts/`), cores em `lib/constants.ts` (`THEME_COLORS`, `CHART_COLORS`) e `lib/colors.ts` |
| Estado | zustand (`store/`), TanStack Query (staleTime 60 s, sem retry). O estado de tela (período, filtros, `view`, `session`, `replay`, `page`, `search`) vive **na URL** |
| i18n | `next-intl`; 54 idiomas em `public/intl/messages/*.json` (`en-US` é a base); chaves em `components/messages.ts` |
| Banco | Postgres via Prisma 7 + `@prisma/adapter-pg`. No Worker, um client por requisição pelo Hyperdrive (`lib/prisma.ts`) |
| Lint | Biome 2 (`biome.json`): 2 espaços, 100 colunas, aspas simples |
| Testes | Vitest (unitários); Playwright só nos testes de API (`tests/api`) e na comparação visual (`scripts/visual-compare.mjs`). **Sem testes de interface** (regra do fork) |
| Deploy | OpenNext (`@opennextjs/cloudflare`) → um Worker; Wrangler. Automático pelo GitHub Actions no push da `main` (`.github/workflows/cloudflare.yml`): migra e depois publica. O PR de promoção roda **Testes e build** (`pnpm verify`), **Ensaio de deploy** (versão sem tráfego + migrações pendentes) e **Scan for secrets**, obrigatórios pela proteção da `main`. A `develop` não tem CI: `pnpm verify` local antes de todo PR. Regra das migrações em `.claude/development-workflow.md` |

## 2. Cloudflare (o que é deste fork)

Detalhes e motivos em [`../CLOUDFLARE.md`](../CLOUDFLARE.md) e no [`../README.md`](../README.md).

- Worker `umami` em `https://analytics.adrianosouzacosta.com.br`, só no domínio próprio (workers.dev e prévias desligados), atrás do **Cloudflare Access**. Só a coleta é pública: `/script.js`, `/api/send` e `/api/batch` (ver `CLOUDFLARE.md`).
- `cloudflare/worker.ts`: grava os cabeçalhos `cf-*` de localização a partir de `request.cf`, limita o login e o 2FA a 10 por minuto por IP e a coleta a 300 por minuto por IP.
- Postgres (PlanetScale) pelo Hyperdrive, **com cache desligado**. Sem ClickHouse, Kafka nem Redis: `cloudflare/stubs/` os substitui por stubs inertes.
- **Bibliotecas só do navegador fora do Worker** (UMI-24): `cloudflare/server-stubs.mjs` troca no build do servidor `chart.js`, `rrweb-player` e, quando o `DEFAULT_LOCALE` é vazio ou `en-US`, os locales do `date-fns`. O startup é quase todo o parse do bundle, então código que o servidor não roda custa CPU. Ao importar uma biblioteca de navegador nova num componente renderizado no servidor, avalie um stub igual; ao importar um locale novo em `src/lib/lang.ts`, o teste `cloudflare/server-stubs.test.ts` cobra o nome no stub.
- **Ícones:** `components/icons.ts` exporta só os ícones usados, e `cloudflare/stubs/lucide-react.js` só embarca esses no servidor. Ao usar um ícone novo, rode `node cloudflare/stubs/generate-lucide-react.mjs`, senão a tela quebra no Worker.
- **Bundle:** cerca de 3,7 MB gzip, exige o Workers Paid. Cada MB a mais aumenta o arranque a frio. Evite dependências novas pesadas.
- Diferenças do upstream em `src/`: só `components/icons.ts`, `lib/detect.ts` e `lib/prisma.ts`. **O fork não muda nenhuma tela.**

## 3. Estrutura de pastas

| Pasta | Conteúdo |
|---|---|
| `app/(main)/` | Painel logado: `App.tsx` (shell e modais bloqueantes), `SideNav`, `TopNav`, `MobileNav`, e as áreas `websites/`, `boards/`, `dashboard/`, `links/`, `pixels/`, `settings/`, `admin/`, `teams/` |
| `app/login`, `app/logout`, `app/sso` | Autenticação |
| `app/share/[slug]` | Páginas públicas compartilhadas |
| `app/(collect)/p`, `app/(collect)/q` | Pixel e link curto (coleta) |
| `app/api/` | 147 rotas de API (mais 13 compat em `app/(compat)`) |
| `components/common/` | Contêineres (`PageBody` com max 1320 px, `PageHeader`, `Panel`, `GridRow`), `DataGrid`, `Empty`, confirmações |
| `components/input/` | Filtros, seletor de datas, selects, `DialogButton`, `UserButton`, `TeamsButton` |
| `components/metrics/`, `components/charts/` | MetricsBar, tabelas de métricas, mapa, gráficos |
| `components/modals/` | Modais globais (2FA) |
| `permissions/` | Regras de acesso por entidade |
| `queries/` | Consultas (Prisma/SQL) |
| `tracker/`, `recorder/` | `script.js` e `recorder.js` |
| `lib/` | Auth, JWT, config, constantes, datas, filtros |

## 4. Autenticação e permissões

- JWT assinado com `APP_SECRET`, enviado como `Authorization: Bearer`, guardado no `localStorage` (`umami.auth`), sessão de 30 dias, invalidado em "Sair de todos os aparelhos" (a impressão `pwd` do `password` aleatório muda). Detalhes em [`docs/auth.md`](docs/auth.md).
- Papéis globais: `admin`, `user`, `view-only`. Papéis de time: `team-owner`, `team-manager`, `team-member`, `team-view-only`. Um `view-only` global nunca ganha escrita por papel de time. A UI esconde botões com as mesmas regras, **mas quem decide é a API** (`permissions/*.ts`).
- O contexto de time é o prefixo `/teams/{teamId}/…`, um rewrite para a mesma rota. `renderUrl()` mantém o prefixo.

## 5. Variáveis que mudam a UI

| Variável | Efeito | No fork |
|---|---|---|
| `CLOUD_MODE` | Esconde login, settings e admin; mostra Search Console, Google Ads e os gates de plano | **desligada** |
| `DISABLE_LOGIN` / `DISABLE_UI` | Tira o login / tira todas as telas | desligadas |
| `PRIVATE_MODE`, `DISABLE_UPDATES` | Escondem o aviso de versão nova | conferir no `wrangler.jsonc` |
| `DISABLE_TELEMETRY` | Sem telemetria | ligada |
| `ENABLE_TEST_CONSOLE` | Habilita `/console/{id}` | desligada |
| `TWO_FACTOR_ENCRYPTION_KEY` | Sem ela, o 2FA aparece como "não configurado". 64 caracteres hex (256 bits); cifra os segredos TOTP | segredo do Worker desde 2026-12-10 (gerado com `openssl rand -hex 32`, sem cópia fora do Worker: se for trocada, os 2FA ativos param e o admin precisa resetá-los) |
| `LINKS_URL`, `PIXELS_URL` | Host dos links curtos e pixels | padrão (`/q`, `/p`) |
| `MCP_ENABLED` | Com `1` (exatamente), liga o servidor MCP em `/mcp` e o estado "Ligado" em Configurações › Conexões › MCP. Qualquer outro valor, ou a variável ausente, deixa o `/mcp` respondendo 404 e a página em "Desligado". Chega ao navegador só como o booleano `useConfig().mcpEnabled` (`getConfig()`, `src/lib/config.ts`), nunca o valor cru | `1` no `wrangler.adriano.jsonc` (UMI-31); desligada no `wrangler.jsonc` |

**Access e o MCP (UMI-30):** o `/mcp` tem aplicação própria no Cloudflare Access ("Umami · MCP", bypass só no caminho exato), entra na regra de rate limit da zona e numa regra de métodos (GET, POST, DELETE, OPTIONS); quem protege é a chave de API. O resto do `/api` continua atrás do Access: integração fora do navegador manda a chave e um service token do Access (`CF-Access-Client-Id` e `CF-Access-Client-Secret`). Detalhes em `CLOUDFLARE.md`.

**E-mail (`src/lib/mail`, só do fork):** binding `MAILER` (Mailer compartilhado, projeto em `MAILER_PROJECT`, padrão `umami`; na instalação do Adriano o projeto `umami` existe no Mailer desde 2026-12-10, remetente `umami@analytics.adrianosouzacosta.com.br`) ou binding `EMAIL` (`send_email` do Email Service) com o remetente em `MAIL_FROM`. `MAIL_PROVIDER` força um deles (`mailer`, `cloudflare`, `log`). Fora de produção, sem binding, o provedor é o `log` (a mensagem sai no console); em produção sem binding, `sendMail` devolve `not_configured`. Em produção nunca loga destinatário, assunto ou corpo; o `log` de desenvolvimento mostra o corpo (para ler o código) e o destinatário mascarado.

**Magic Link (`src/lib/magic-link`, só do fork):**
- `APP_URL` é obrigatória em produção: o link do e-mail é montado só a partir dela, nunca do host do pedido.
- `ADMIN_EMAIL` é um segredo do Worker (`wrangler secret put ADMIN_EMAIL`), nunca no repositório. Ele libera o primeiro acesso do admin mais antigo.
- Os textos do e-mail ficam no namespace `magicLink` de `public/intl/messages`.
- Rotas: `POST /api/auth/magic-link` (pede o link; resposta sempre igual, envio em `after()`) e `POST /api/auth/magic-link/verify` (gasta o token e abre a sessão com `openSession`, de `src/lib/magic-link/session.ts`). `POST /api/auth/login` responde 410.
- Testes de `cloudflare/` rodam no `pnpm test` (`cloudflare/**/*.test.ts` no `vitest.config.ts`).
- O lint do CI cobre também `src/app/api/auth`.
- Telas: `/login` (pede o link) e `/login/magic-link` (gasta o token no POST do botão "Entrar"). A lógica sem React fica em `app/login/magic-link-flow.ts`. A validade mostrada vem de `src/lib/magic-link/ttl.ts` (`TOKEN_TTL_MINUTES`), que o núcleo também usa.
- `next.config.ts` manda `Referrer-Policy: no-referrer` só em `/login/magic-link`.
- Senha: a coluna `password` existe só para a impressão `pwd` das sessões. `randomPasswordHash()` (`src/lib/password.ts`) gera o valor na criação do usuário e em `POST /api/me/sessions/revoke` ("Sair de todos os aparelhos"). Não existe rota de troca de senha.
- `userEmailParam` (`src/lib/schema.ts`): e-mail validado com o `EMAIL_PATTERN` da porta de e-mail, até 255 caracteres depois do trim. A inferência do OpenAPI o conhece (`knownSchemas` em `src/openapi/source-analysis.ts`).
- **Pegadinha (OpenAPI):** `pnpm openapi:contracts` também reescreve contratos que não mudaram (reordena as propriedades de `links`). Antes de commitar, desfaça os `contract.generated.ts` sem relação com a tarefa.

**Provedor de e-mail novo:** a porta (`src/lib/mail/index.ts`) não conhece provedor nenhum. Cada provedor é um adaptador em `src/lib/mail/providers/`, uma fábrica `{ name, allowedInProduction, create(env) }`. O `create` recebe o ambiente inteiro (bindings e variáveis), lê só a própria configuração e devolve `null` quando ela falta. Para acrescentar um: crie o arquivo com o teste unitário ao lado e acrescente uma linha na lista de `providers/index.ts` (a ordem da lista é a prioridade sem `MAIL_PROVIDER`). Quem envia importa só `sendMail` e os tipos de `@/lib/mail`. Se o provedor escolhido falhar, a porta devolve `send_failed` sem tentar o próximo. Detalhes e exemplo em `CLOUDFLARE.md` ("Adding an e-mail provider").

**Telas que não existem neste fork:** Search Console e Google Ads (só Cloud), SSO (precisa de Redis), cobrança e placeholders de upgrade. Não entram no redesign.

## 6. Testes

- **Unitários:** `pnpm test` (Vitest; gera o Prisma client antes). 295 arquivos e 3.089 testes (15/12/2026, UMI-50). Numa worktree nova, construa antes os pacotes do workspace (`pnpm --filter @umami/api-client build` e `pnpm --filter @umami/mcp build`), senão `src/app/mcp/route.test.ts` não acha os imports. Sem `.env`, o `prisma generate` do `pnpm test` aceita um `DATABASE_URL` de mentira (`postgresql://x:x@127.0.0.1:5432/x`), porque nenhum teste abre conexão; o `pnpm dev` também exige `APP_SECRET`. UI em `*.test.tsx` ao lado do componente.
- **Dois pools do Vitest (UMI-50, 15/12/2026):** 295 arquivos e 3.089 testes em 9–12 s com a máquina livre (eram ~55 s no pool padrão). Com outras sessões rodando, o tempo sobe junto com a carga e o `backup-codes.test.ts` (bcrypt em JS) pode estourar os 5 s.
  - O `vitest.config.ts` tem dois projetos. O `vmThreads` roda quase tudo e cria o jsdom uma vez por worker. O `forks` roda só a lista de `cloudflare/vitest-forks.mjs`: testes do upstream (que não editamos) incompatíveis com o contexto de VM (`useReducedMotion`, `tracker/index`, `openapi/compatibility-routing`) ou que alteram `process.env` direto.
  - **Ambiente nos testes:** só com `vi.stubEnv`. O `unstubEnvs: true` desfaz os stubs antes de cada teste. O `cloudflare/vitest-setup.ts` (depois do `src/test/setup.ts` do upstream) tira uma foto do `process.env` antes de cada arquivo e a restaura no fim, porque no `vmThreads` os arquivos de um worker dividem o `process.env`. Sem isso, um `CLOUD_MODE='1'` esquecido derrubava os testes de 2FA de outro arquivo.
  - **Guarda (`cloudflare/vitest-forks.test.ts`):** falha quando um teste fora da lista altera `process.env` direto (atribuição, `delete`, `Object.assign`; o `??=` é aceito) ou quando um nome da lista não existe mais. Se ela acusar um teste nosso, troque por `vi.stubEnv`. Se acusar um do upstream (num rebase), ponha-o na lista. Se um teste novo do upstream falhar só no `vmThreads`, ele também entra na lista.
- **Sem testes de interface (regra do fork):**
  - Nada de teste novo que renderiza tela ou componente, nem e2e.
  - Os 38 `*.test.tsx` do upstream ficam até uma mudança nossa quebrar um deles; aí ele é apagado, não reescrito.
  - Não há suíte e2e (saiu na UMI-4.7).
  - A tela é conferida por comparação visual com o layout aprovado (95% ou mais), localmente e fora do CI. Ver `.claude/development-workflow.md`.
- **Comparação visual:** `node scripts/visual-compare.mjs [--url …] [--suite magic-link|usuarios|componentes] [--only tela,…]` com o `pnpm dev` de pé. Suítes: `magic-link` (`design/umi-4-magic-link/`), `usuarios` (`design/umi-4-6-usuarios/`, simula a API inteira com um admin e três usuários, um sem e-mail) e `componentes` (a galeria `/galeria` contra `design/l1-componentes/`). Usa Playwright (Chromium) e `pixelmatch`/`pngjs` (só devDependencies), simula a API no navegador e grava capturas e diffs em `.visual-compare/`. Nunca roda no CI. Telas novas entram como suíte nova. Na UMI-4.6: 96 pares, mínimo 99,25%.
- **Lint:** `pnpm lint` (`biome lint .`) acusa 9 erros herdados do upstream (`scripts/seed-data.ts`, `Heatmap.tsx`, `not-found.tsx` etc.). O lint do CI (só o código do fork) passa; rode `biome check` nos arquivos tocados.
- **Banco local para o `pnpm dev`:** se o Postgres do `.env` estiver fechado, um PGlite serve (`@electric-sql/pglite` com `pgcrypto`, exposto por `@electric-sql/pglite-socket`), com `prisma migrate deploy` e `ADMIN_EMAIL` no `.env`: pedir o link com o `ADMIN_EMAIL` entra como o admin (primeiro acesso), e o link sai no console (provedor `log`).
- **API:** `tests/api` (Playwright, só `request`). Entra por Magic Link: `tests/api/helpers/auth.ts` planta o token (só o SHA-256) em `magic_link_token` pelo serviço `db` do `docker-compose.test.yml` e o gasta no verify de verdade. API key não serve para tudo, porque é bloqueada em `/api/users`, `/api/admin`, `/api/2fa`, `/api/auth` e `/api/me/api-keys`.
  - **A imagem Docker do `pnpm test:api` não monta neste fork** (o `Dockerfile` copia `/app/generated`, que só o `build:prisma:client` cria, e esse passo não funciona com o runtime `cloudflare`). Rode a suíte contra o `pnpm dev` com o Postgres do compose, como em `CLOUDFLARE.md` ("API test suite"): `docker compose -f docker-compose.test.yml -p umami-api-test up -d --wait db` (porta 55432 no loopback, `UMAMI_TEST_DB_PORT`), `db:migrate`, `openapi:generate`, `pnpm dev` na 3100 com as variáveis do compose (inclusive `ADMIN_EMAIL=admin@example.test`) e `PLAYWRIGHT_BASE_URL=http://localhost:3100 UMAMI_TEST_DB=postgres pnpm test:api:run`.
  - Resultado na UMI-4.7: 273 passaram, 2 falharam (pré-existentes do upstream: `event-data.spec.ts:253` com o campo novo `grandTotal`, e `replays.spec.ts:99` com 500 do `gunzipSync`), 4 não rodaram (resto do describe serial de replays).

## 7. Comandos

O pnpm 12 é o gerenciador (`packageManager`).

```bash
pnpm install
pnpm dev               # next dev (precisa de .env com DATABASE_URL); não mexe mais no AGENTS.md (agentRules: false)
pnpm test              # vitest
pnpm verify            # antes de todo PR: os passos do CI (lint do fork, pacotes, testes, build) e o Gitleaks
pnpm lint              # biome lint
pnpm check:messages    # chaves de i18n faltando
pnpm build             # build da Cloudflare (OpenNext/webpack); é o que o deploy usa
pnpm run deploy        # migrações + deploy do Worker (produção!)
```

**`pnpm dev` recarregando a página sem parar** (o HMR manda `restart` e `reloadPage: HMR hash mismatch` em loop): é o cache de dev do Turbopack velho, visto depois de apagar worktrees de dentro de `.claude/worktrees` (UMR-78). Pare o servidor, apague `.next/dev` e suba de novo.

## 8. Upstream

- `git fetch upstream && git rebase upstream/master` traz as versões novas. Depois rode `pnpm install`, `pnpm test`, `pnpm build` e `node cloudflare/stubs/generate-lucide-react.mjs`.
- No rebase de 09/12/2026, o upstream trouxe um teste (`lib/prisma.test.ts`) que obrigou a limitar o proxy por requisição do Prisma ao runtime dos Workers.
- O upstream tem uma branch `redesign` em andamento. Veja os riscos em [`redesign/plan.md`](redesign/plan.md).
