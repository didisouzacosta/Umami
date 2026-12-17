# Autenticação e primeiro acesso

## Telas

| URL | Arquivo | O que faz |
|---|---|---|
| `/` | `app/page.tsx` | Só redireciona: sem token vai para `/login`; com o último time vai para `/teams/{id}/websites`; senão para `/websites` |
| `/login` | `app/login/LoginPage.tsx`, `LoginForm.tsx` | Pede só o e-mail e chama `POST /api/auth/magic-link` com `{ email, locale }`. A API responde sempre 200, então a tela seguinte é sempre "Confira seu e-mail", com "Enviar de novo" e "Usar outro e-mail" |
| `/login/magic-link` | `app/login/magic-link/MagicLinkPage.tsx` | Página do link do e-mail. Tira o token da URL na hora e só o gasta no botão "Entrar" (`POST /api/auth/magic-link/verify`). Segue para `/login/two-factor` ou abre a sessão. Link inválido, expirado ou usado: tela com "Pedir novo link" |
| `/login/two-factor` | `app/login/two-factor/LoginTwoFactorPage.tsx` | Código TOTP de 6 dígitos ou código de reserva (`POST /api/2fa/verify`); lógica em `two-factor-flow.ts` |
| `/logout` | `app/logout/LogoutPage.tsx` | Chama `POST /api/auth/logout`, apaga o token e vai para `/login` |
| `/sso` | `app/sso/SSOPage.tsx` | Recebe `?token=&url=` e redireciona. **Não funciona no fork** (precisa de Redis) |

**Não há senha, recuperação de senha, cadastro nem assistente de setup.** Entra-se só pelo Magic Link; o primeiro acesso do admin usa o `ADMIN_EMAIL` (UMI-4.2).

## Magic Link (UMI-4)

A autenticação é só por **Magic Link, sem senha**. As decisões estão na UMI-4 do Kaneo.

- **UMI-4.1 (feita, `87d039e9c`):**
  - `User.email` é opcional, único e gravado sem espaços nas pontas e em minúsculas (`getUserByEmail`, `updateUserEmail`).
  - Tabela `magic_link_token`, que guarda só o hash SHA-256 do token.
  - A migração `28_add_magic_link` troca o `password` de todos por um bcrypt aleatório: ninguém entra por senha (nem `admin`/`umami`), as sessões abertas caem e as API keys continuam valendo. A migração usa a extensão `pgcrypto`.
  - No modo cloud, apagar um usuário libera o e-mail dele e apaga os tokens.
- **UMI-4.2 (feita, PR didisouzacosta/Umami#1):** núcleo em `src/lib/magic-link`, sem rotas nem telas.
  - `requestMagicLink(email, locale)`:
    - devolve sempre `{ ok: true }` e nunca lança;
    - limite de 3 links por usuário a cada 15 minutos;
    - um pedido novo invalida os anteriores;
    - token de 32 bytes em base64url, com só o SHA-256 dele no banco;
    - a emissão roda numa transação serializável.
  - O link é `APP_URL` + `/login/magic-link?token=…`.
    - Em produção, a `APP_URL` precisa ser https (ou localhost), sem credenciais, consulta ou fragmento; sem ela, nada é criado nem enviado.
    - Fora de produção, sem `APP_URL`, o link usa `http://localhost:${PORT:-3000}`.
    - Vai sempre para o e-mail gravado no banco, só pela porta `sendMail` (tag `magic-link`).
  - `consumeMagicLink(token)`:
    - um único `UPDATE … RETURNING` condicionado a "não usado e não expirado" (15 minutos);
    - devolve o usuário ativo ou `null`.
  - **Primeiro acesso:**
    - enquanto nenhum usuário tem o `ADMIN_EMAIL` (segredo), o link pedido com ele entra como o admin mais antigo, desde que esse admin ainda não tenha e-mail;
    - o e-mail é gravado no consumo, que confere tudo de novo.
  - **Textos do e-mail:** no namespace `magicLink` do i18n, nos 54 idiomas. O inglês vai no bundle; os outros idiomas são lidos do binding `ASSETS` (ou do disco no Node), com o inglês como reserva.
  - **Para a UMI-4.3:**
    - a rota responde na hora e roda `requestMagicLink` em segundo plano (`after()` ou `waitUntil`), senão a latência revela se a conta existe;
    - a sessão só abre depois do TOTP para quem tem 2FA.
  - **Para a UMI-4.5:** a página `/login/magic-link` usa `Referrer-Policy: no-referrer`, tira o token da URL (`history.replaceState`) e só gasta o token no POST.
  - O provedor `log` (só fora de produção) mostra o link no console, de propósito: é o teste manual do `pnpm dev`.
- **UMI-4.3 (feita, PR didisouzacosta/Umami#6, merge `2efa1e75e`):** rotas da API, sem telas.
  - `POST /api/auth/magic-link` com `{ email, locale? }`:
    - valida com zod (`schema.ts`): e-mail com o `EMAIL_PATTERN` da porta de e-mail, até 255 caracteres depois do trim; `locale` até 16 caracteres (o núcleo só usa um `xx-XX` válido);
    - corpo inválido dá **400 genérico** (`bad-request`), sem o motivo nem o valor;
    - corpo válido dá sempre **200 `{ ok: true }`**, antes de qualquer consulta: o `requestMagicLink` roda depois da resposta, em `after()` do Next (no Worker, o OpenNext o liga ao `ctx.waitUntil`);
    - o ambiente de e-mail (`currentMailEnvironment()`) é lido ainda dentro do pedido.
  - `POST /api/auth/magic-link/verify` com `{ token }`:
    - corpo inválido dá 400; token inválido, expirado ou já usado dá o mesmo **401 `magic-link-invalid`**;
    - com TOTP ativo, devolve `{ requiresTwoFactor: true, partialToken }` (5 minutos) e a sessão abre em `/api/2fa/verify`, como no login antigo;
    - sem TOTP, devolve `{ token, user }` no formato do login antigo (inclui `passwordChangeRequired` e `teams`);
    - 2FA obrigatório e ainda não configurado: a sessão sai com `twoFactorSetup` (só as rotas de configuração), como antes.
  - A lógica de sessão saiu do `login/route.ts` e foi para `src/lib/magic-link/session.ts` (`openSession`), sem cópia.
  - `POST /api/auth/login` responde **410** (`password-login-removed`) para qualquer corpo. Scripts usam API key.
  - O Worker limita por IP (10 por minuto, um balde só) `/api/auth/magic-link`, `/api/auth/magic-link/verify`, `/api/2fa/verify` e `/api/auth/login`. A lista fica em `cloudflare/rate-limit.ts`, com teste em `cloudflare/rate-limit.test.ts` (o Vitest passou a incluir `cloudflare/**/*.test.ts`).
  - Contratos OpenAPI curados: `requestMagicLink` e `verifyMagicLink`; o `login` virou `deprecated`, só com o 410. O cliente `packages/api-client` foi gerado de novo.
- **UMI-4.5 (feita, PR didisouzacosta/Umami#8, merge `faa4a8a8e`):** telas do Magic Link, no layout aprovado da UMI-4.4 (`design/umi-4-magic-link/`).
  - **`/login`:**
    - só o campo de e-mail (`type="email"`, `autoComplete="email"`, `autoFocus`) e "Enviar link";
    - manda `{ email (sem espaços nas pontas), locale }`, com o idioma atual da tela;
    - qualquer falha (rede, 429 do Worker, 400) mostra só `message.error` no `Form error`, com o e-mail preenchido;
    - "Confira seu e-mail" mostra o e-mail digitado e a validade (`TOKEN_TTL_MINUTES`, de `src/lib/magic-link/ttl.ts`, o mesmo número do núcleo);
    - "Enviar de novo" (`variant="outline"`) repete o pedido com o mesmo e-mail; se falhar, volta ao formulário com o erro;
    - "Usar outro e-mail" (`variant="quiet"`) volta ao formulário vazio.
  - **`/login/magic-link`:**
    - a rota manda `Referrer-Policy: no-referrer` (`next.config.ts`) e a página tem a meta `referrer` igual, de reserva;
    - o token sai da URL no primeiro efeito (`history.replaceState`, sem consulta nem fragmento), antes da consulta do usuário logado;
    - abrir o link não gasta o token (pré-visualização do cliente de e-mail, antivírus): só o POST do botão "Entrar" gasta;
    - sem token na URL (inclusive ao recarregar a página), vai direto para "link inválido", sem POST;
    - 400 ou 401 (`magic-link-invalid`) → "Link inválido ou expirado" e "Pedir novo link" (`variant="primary"`, vai para `/login`); o token é esquecido;
    - outras falhas (429, 500, rede) → `message.error` no `Form error`, e "Entrar" tenta de novo com o mesmo token;
    - `{ requiresTwoFactor, partialToken }` → `sessionStorage['umami.partial-token']` e `/login/two-factor`, que não mudou;
    - `{ token, user }` → `setClientAuthToken`, `setUser` e a URL de origem (`consumeReturnUrl`) ou `/`.
  - A lógica fica sem React em `app/login/magic-link-flow.ts` (`buildMagicLinkRequest`, `takeTokenFromUrl`, `readVerifyResponse`, `completeSignIn`, `magicLinkReducer`), com testes unitários ao lado.
  - Estrutura igual à do `LoginPageWrapper` (`surface-raised`, `15vh`). A coluna tem largura fixa de 300 px (`LOGIN_CONTENT_WIDTH`, em `app/login/LoginHeader.tsx`, junto do logo e do título): o zen não tem um token de 300.
  - Textos no namespace `magicLink` (`magicLinkMessages`, em `components/messages.ts`), nos 54 idiomas. Reaproveita `label.email`, `label.login` e `message.error`. Traduções a revisar por quem fala o idioma: fo-FO, my-MM, si-LK e km-KH.
  - Saiu o `PasswordChangeRequiredModal` (e o teste dele), o `required` do `PasswordEditForm` (que só o modal usava, e o `PasswordEditForm.test.tsx` do upstream, que quebrou) e a chave `message.password-change-required` dos 54 idiomas. A API ainda devolve `passwordChangeRequired`; o resto da senha sai na UMI-4.6.
  - Comparação visual: `node scripts/visual-compare.mjs` com o `pnpm dev` de pé. Simula as respostas da API no navegador (não precisa de banco), captura as 8 telas × 375/768/1440 × claro/escuro em pt-BR e compara com `pixelmatch` (`threshold` 0.1). Mínimo de 95% por par; resultado na UMI-4.5: mínimo de 99,25%. Capturas e diffs em `.visual-compare/` (ignorada pelo git).
  - **Pendência (vem do upstream):** depois de entrar, o app volta uma vez ao `/login` e perde a URL de origem. A consulta `['login']` (`useLoginQuery`) guarda o 401 de quando a página abriu, e o `App.tsx` manda para `/login` com `window.location.href`; lá a sessão já vale e o app volta para `/`. Conserto provável: limpar a consulta `['login']` (ou o erro dela) ao abrir a sessão.
- **UMI-4.6 (feita): usuários e 2FA sem senha; "Sair de todos os aparelhos".** PRs didisouzacosta/Umami#10 (API, merge `ccf9e0b7f`), #11 (layout, `71b64b8fd`) e #12 (telas, `3bfcf3c1d`).
  - **Layout** aprovado pelo dono em `design/umi-4-6-usuarios/` (48 PNGs e README). Decisões: layout mínimo, sem visual novo, porque o redesign vem no UMR; e-mail no Perfil só para leitura; botão de sair no estilo padrão, com o vermelho só na confirmação.
  - **Senha aleatória:** `randomPasswordHash()` (`src/lib/password.ts`) grava o bcrypt (10 rodadas) de 32 bytes aleatórios, descartados na hora, como fez a migração 28. É usado na criação de usuário e em "Sair de todos os aparelhos". Saíram `checkPassword`, `hasDefaultPassword` e `createSessionToken`.
  - **Saiu `POST /api/me/password`** (rota, teste e contrato). No `@umami/api-client`, o `updateMyPassword` deu lugar a `revokeMySessions`.
  - **Saiu `passwordChangeRequired`** do `checkAuth` (tipo `Auth`), de `/api/auth/verify`, de `/api/me` e do usuário da sessão em `/api/auth/magic-link/verify` e `/api/2fa/verify` (`openSession`).
  - **`POST /api/me/sessions/revoke` ("Sair de todos os aparelhos"):**
    - sem corpo; vale para o usuário logado; pedido só com share token dá 401;
    - grava um `password` aleatório novo, a impressão `pwd` do JWT muda e **todas as sessões caem, inclusive a atual**; responde `{ ok: true }`, sem token novo;
    - com Redis, também apaga a chave da sessão atual;
    - API keys continuam valendo e não chegam a essa rota (`/api/me/sessions` está no `API_KEY_BLOCKED_PATHS`);
    - na tela: painel "Sessões" em `/settings/security` com o `SignOutEverywhereButton`; confirmar leva a `${basePath}/logout`.
  - **`POST /api/2fa/disable`** pede só `{ token }` (6 dígitos do TOTP), sem senha (decisão 14). O resto não mudou: 403 com 2FA obrigatório, limite de tentativas, código já usado recusado. Saiu o erro `two-factor-error-incorrect-password`.
  - **`POST /api/2fa/verify`** já pedia só o código com o partial token; a decisão 14 se referia ao antigo passo da senha. Só saiu o `passwordChangeRequired` da resposta.
- **UMI-4.7 (feita, PR didisouzacosta/Umami#14, merge `11f5a6696`): fechamento.**
  - Saiu a suíte `tests/e2e` (decisão 18: toda ela entrava por senha), o `playwright.config.ts`, os scripts `test:e2e*` e o modo `--e2e` do `scripts/test-api.ts`. Os `data-test` do código ficam: são do upstream e os `*.test.tsx` usam o mesmo atributo (`src/test/setup.ts`). O `@playwright/test` fica: a suíte `tests/api` e o `scripts/visual-compare.mjs` usam.
  - **`tests/api` sem senha:** entra pelo próprio Magic Link. `helpers/auth.ts` planta o token no banco de teste do jeito que o servidor guarda (SHA-256 de 32 bytes em base64url, em `magic_link_token`) e o gasta no `POST /api/auth/magic-link/verify` de verdade (`signIn`, `plantMagicLinkToken`, `verifyMagicLink`). O SQL roda no serviço `db` do Compose (`helpers/db.ts`, `docker compose exec`).
    - Por que não só API key: ela é bloqueada em `/api/users`, `/api/admin`, `/api/2fa`, `/api/auth` e `/api/me/api-keys` (`API_KEY_BLOCKED_PATHS`), e a suíte testa essas rotas. A fixture `apiKey` continua, criada a partir da sessão do admin.
    - O `docker-compose.test.yml` tem um `ADMIN_EMAIL` fictício (`admin@example.test`): o primeiro login do admin na preparação passa pelo primeiro acesso e grava o e-mail.
    - Testes novos, sem e-mail real: `POST /api/auth/login` responde 410; `POST /api/auth/magic-link` responde igual para e-mail cadastrado e desconhecido; o verify abre a sessão uma vez só (reuso dá 401 `magic-link-invalid`) e recusa token vencido ou desconhecido com o mesmo 401; o admin ficou com o `ADMIN_EMAIL`; "Sair de todos os aparelhos" derruba todas as sessões e mantém as API keys; com TOTP, o verify devolve o partial token, que não vale como sessão.
  - **Wrangler:** `APP_URL=https://analytics.adrianosouzacosta.com.br` em `wrangler.adriano.jsonc`, comentada no `wrangler.jsonc`. `ADMIN_EMAIL` documentado nos dois como segredo do Worker (`wrangler secret put ADMIN_EMAIL --config wrangler.adriano.jsonc`), sem valor no repositório. O deploy do GitHub Actions não precisa de nada novo: segredos do Worker sobrevivem ao deploy.
  - `CLOUDFLARE.md` e `README.md` sem usuário padrão nem login por senha: primeiro acesso pelo `ADMIN_EMAIL`, seções "Sign-in (Magic Link)" e "API test suite".
  - **Sessão sem impressão é recusada:** o `checkAuth` (`src/lib/auth.ts`) recusa token sem `pwd` (JWT ou sessão no Redis). Antes ele só conferia a impressão quando o token a tinha, e um token antigo sem `pwd` não caía com a migração 28 nem com "Sair de todos os aparelhos". Todo emissor (Magic Link, `/api/2fa/verify`, SSO) grava o `pwd`.
- **Em produção desde 2026-12-10** (promoção pelos PRs #20, #23 e #25). No caminho:
  - o CI passou a compilar os pacotes do workspace antes dos testes (#22) e a passar a string local do Hyperdrive ao deploy do OpenNext (#24);
  - as tabelas de `public` eram do papel original do PlanetScale (`main-2026-11-25`, o do Hyperdrive), e o papel das migrações não podia alterá-las. Com aprovação do dono, a posse das 30 tabelas passou para o papel `postgres`, do qual o papel do app e o das migrações fazem parte (com herança). Uma migração nova precisa de um papel membro do `postgres`.
- **A UMI-4 terminou com a UMI-4.7.** Pré-requisitos que foram preparados para a promoção:
  - UMI-3.3: projeto `umami` no Mailer (staging e produção), remetente `Umami <umami@analytics.adrianosouzacosta.com.br>`, domínio `analytics.adrianosouzacosta.com.br` em Email Sending; envio de teste pelo `mailer-preview` chegou;
  - segredo `ADMIN_EMAIL` gravado no Worker `umami` (`wrangler secret put ADMIN_EMAIL --config wrangler.adriano.jsonc`);
  - `APP_URL` no `wrangler.adriano.jsonc`;
  - segredos do GitHub Actions gravados em 2026-12-10: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (token "GitHub Actions · Umami deploy", modelo "Edit Cloudflare Workers" limitado à conta e à zona `adrianosouzacosta.com.br`, **vence em 2027-12-10**) e `DIRECT_DATABASE_URL` (papel `github-actions-migrations` do PlanetScale, com o papel `postgres` para as migrações). Nesta promoção a `DIRECT_DATABASE_URL` é obrigatória: sem ela o workflow pula as migrações e o login quebra.
- **A UMI-4.2 manda o link sempre para o e-mail gravado no banco,** nunca para o texto digitado.

- **E2.1 (feita, PRs 105 e 108):** `/login` e `/login/magic-link` no visual da L6, com a função igual.
  - A resposta é sempre 200, e a mensagem é genérica, inclusive no 429.
  - O token sai da URL ao abrir e só é gasto no "Entrar".
  - O 2FA continua pelo `sessionStorage`, e o `consumeReturnUrl` fica.
  - O foco vai ao título de "Confira seu e-mail" e de "Link inválido".
  - O 2FA já usa a moldura nova e fica todo centralizado; o resto do conteúdo dele muda na E2.2.
  - Saíram o `LoginHeader` e o `LOGIN_CONTENT_WIDTH`.
- **E2.2 (feita, PRs 127 e 131):** `/login/two-factor` no visual da L6.3, com a função igual.
  - A lógica está em `app/login/two-factor/two-factor-flow.ts`, em funções puras:
    - `takePartialToken` lê e apaga o partial token;
    - `buildVerifyRequest` monta o corpo com o código ou o código de reserva;
    - `readVerifyError` lê o erro: bloqueio com `lockedUntil` válido, a chave do erro, ou `message.error` para código desconhecido e 429 sem código;
    - `formatLockTime` dá a hora sem segundos (`timeStyle: 'short'`);
    - `isLockOver` diz se o bloqueio acabou;
    - `twoFactorReducer` e `canSubmit` cuidam do estado da tela.
  - Cinco estados: código, reserva, verificando, erro e bloqueado. O reducer ignora a troca de modo enquanto verifica.
  - O erro fica abaixo do campo, em `role="alert"`, com `aria-invalid`. Digitar apaga o erro; um código recusado limpa as caixas e devolve o foco à primeira.
  - O bloqueio aparece num `Alert` de aviso com `role="alert"` ("Muitas tentativas. Tente de novo às {time}."). Campo e "Verificar" ficam desabilitados até a hora, e a tela desbloqueia sozinha.
  - Em pt-BR, "backup" virou "reserva" só no login; os modais de Configurações mudam na E7.3. A chave `label.two-factor-use-app` ("Usar código do aplicativo") entrou nos 54 idiomas.
  - O teste com banco real e app autenticador ainda não foi feito: o `.env` local não tem `TWO_FACTOR_ENCRYPTION_KEY`. A tela foi conferida com o `/api/2fa/verify` simulado.
- **E2.3.1 (feita, PR 126):** o filtro do `/sso` e a ordem do logout viraram funções puras com testes (ver "Regras").
- **E2.3.2 (feita, UMR-189, PR 135):** tela de carregamento da L6.3.
  - A `LoadingScreen` (`src/components/ds/LoadingScreen.tsx`) mostra a marca e um spinner de 20 px em `accent`, no centro, sobre o `canvas`.
  - É `role="status"` com `label.loading`, aparece sem atraso e continua girando com reduced-motion.
  - É usada na raiz, no logout, no SSO, no `LoginPageWrapper` e no carregando do usuário e do time do `App.tsx`. Os outros carregandos do app ficam.
  - A regra de destino da raiz está em `app/root-redirect.ts` (`getRootDestination`). O `/sso` sem `url` ou sem `token` volta à raiz; antes girava para sempre.

## Regras

- O login pede só o e-mail. O botão só envia com o campo preenchido. A resposta é sempre igual, exista a conta ou não; falhas de rede e o 429 do Worker aparecem como `message.error`.
- O token do Magic Link só é gasto no POST do botão "Entrar" de `/login/magic-link`, nunca ao abrir a página. A URL perde o token assim que a página abre, e a rota não manda Referer.
- Depois do login, o app volta para a URL de origem (`lib/return-url.ts`, `consumeReturnUrl`).
- No 2FA, o *partial token* vai para o `sessionStorage` (`umami.partial-token`) e é apagado ao ler; recarregar a página manda de volta para `/login`. O partial token só vale em `/api/2fa/verify`.
- O OTP de 6 dígitos envia sozinho ao completar. Há um alternador para usar o código de backup. Cada caixa do `OtpInput` tem o rótulo `label.two-factor-digit` ("Dígito {n}"), e a prop `invalid` liga o `aria-invalid` nas seis (E2.2.1, UMR-186).
- Bloqueio: 5 tentativas erradas bloqueiam por 15 min. A tela mostra a hora (`lockedUntil`) e desabilita o envio.
- O `App.tsx` não tem mais o modal de troca de senha obrigatória (UMI-4.5); o único modal bloqueante é o do 2FA obrigatório.
- **2FA obrigatório** (global, por time ou por usuário) e ainda não configurado: abre o `TwoFactorSetupModal required`, sem saída, e o conteúdo por baixo fica inerte (`pointer-events: none`, `aria-hidden`).
- O logout chama a API **antes** de apagar o token local, e apaga mesmo se a API falhar. O fluxo está em `app/logout/logout-flow.ts`, com as dependências injetadas (E2.3.1).
- `/sso` só redireciona para caminho da mesma origem: começa com `/`, sem `//`, `\`, `:` nem caractere de controle ou espaço, e o caminho normalizado não pode começar com `//` (fecha `/\evil.com`, `/<tab>/evil.com` e `/..//evil.com`). Recusado, vai para `/` sem gravar o token. A regra está em `app/sso/sso-redirect.ts` (E2.3.1, UMR-187).
- O token (JWT com `APP_SECRET`) fica em `localStorage['umami.auth']`, dura 30 dias e carrega a impressão do `password` do usuário (`pwd`). Ninguém conhece esse valor: ele é aleatório e só muda em "Sair de todos os aparelhos" (`POST /api/me/sessions/revoke`), que derruba todas as sessões, inclusive a atual.
- Desativar o 2FA pede o código TOTP de 6 dígitos, sem senha.
- O 2FA exige `TWO_FACTOR_ENCRYPTION_KEY`. Sem ela, a UI mostra "não configurado" e desabilita os switches.
- O Worker limita `/api/auth/magic-link`, `/api/auth/magic-link/verify` e `/api/2fa/verify` (e o antigo `/api/auth/login`) a 10 por minuto por IP, num balde só (`cloudflare/rate-limit.ts`).
- `API_KEY_BLOCKED_PATHS` mora em `src/lib/api-key-paths.ts`, um módulo sem nenhum import, para a página Conexões › API ler a lista no navegador (UMI-36). O `src/lib/api-key.ts` reexporta a constante, e o `isApiKeyBlockedPath`, que barra a chave por prefixo, não mudou. Rota nova a bloquear entra em `api-key-paths.ts`.
- Com `DISABLE_LOGIN` ou `CLOUD_MODE`, `/login`, `/login/magic-link`, `/login/two-factor` e `/logout` não renderizam.

## Testes existentes

- Não há e2e: a suíte `tests/e2e` saiu na UMI-4.7. As telas de login são conferidas pela comparação visual (`scripts/visual-compare.mjs`).
- API (`tests/api`): `auth.spec.ts` (410 do login antigo, pedido do link, verify de uso único, token vencido, primeiro acesso), `account.spec.ts` (`/api/me/sessions/revoke`), `two-factor.spec.ts` (verify com TOTP devolve o partial token) e `users.spec.ts` (criar e editar com e-mail). Entram por Magic Link plantado no banco (`tests/api/helpers/auth.ts`).
- Unitários: `app/login/magic-link-flow.test.ts` (pedido do link, token da URL, resposta do verify, abertura da sessão, estados da página), `app/sso/sso-redirect.test.ts` (destinos aceitos e recusados), `app/logout/logout-flow.test.ts` (ordem do logout, falha da API, `basePath`), `app/root-redirect.test.ts` (destino da raiz), `components/ds/loading-screen.css.test.ts`, `app/login/two-factor/two-factor-flow.test.ts` (partial token, corpo do verify, erros, bloqueio, reducer), `two-factor-layout.test.ts`, `components/common/otp-input.css.test.ts` e `OtpInput.test.tsx`. Saíram `PasswordChangeRequiredModal.test.tsx`, `PasswordEditForm.test.tsx` `LoginTwoFactorPage.test.tsx` (E2.2.1: quebrou com o rótulo no i18n; a lógica da tela ganhou testes na E2.2.2) e `app/page.test.tsx` (E2.3.2: renderizava a raiz sem i18n; a regra foi para `root-redirect.ts`).
- Unitários de rota (UMI-4.6): `api/me/sessions/revoke/route.test.ts`, `api/users/route.test.ts`, `api/users/[userId]/route.test.ts`, `api/2fa/disable/route.test.ts` (só com TOTP) e `randomPasswordHash` em `lib/password.test.ts`. Os de usuários e 2FA rodam o schema zod da rota (o mock do `parseRequest` chama `schema.safeParse`). Saiu `api/me/password/route.test.ts`.
