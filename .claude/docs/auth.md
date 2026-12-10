# Autenticação e primeiro acesso

## Telas

| URL | Arquivo | O que faz |
|---|---|---|
| `/` | `app/page.tsx` | Só redireciona: sem token vai para `/login`; com o último time vai para `/teams/{id}/websites`; senão para `/websites` |
| `/login` | `app/login/LoginPage.tsx`, `LoginForm.tsx` | Usuário e senha (`POST /api/auth/login`). Com 2FA, segue para `/login/two-factor` |
| `/login/two-factor` | `app/login/two-factor/LoginTwoFactorPage.tsx` | Código TOTP de 6 dígitos ou código de backup (`POST /api/2fa/verify`) |
| `/logout` | `app/logout/LogoutPage.tsx` | Chama `POST /api/auth/logout`, apaga o token e vai para `/login` |
| `/sso` | `app/sso/SSOPage.tsx` | Recebe `?token=&url=` e redireciona. **Não funciona no fork** (precisa de Redis) |

**Recuperação de senha, cadastro e assistente de setup não existem.** A senha só muda logado (Configurações → Segurança), por um admin (Admin → Usuários) ou pelo modal obrigatório do primeiro login.

## Em andamento: Magic Link (UMI-4)

A autenticação está sendo trocada por **Magic Link, sem senha**. As decisões estão na UMI-4 do Kaneo. As telas e regras acima valem até a UMI-4.5.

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
  - `POST /api/auth/login` responde **410** (`password-login-removed`) para qualquer corpo. Scripts usam API key. A `LoginForm` ainda chama essa rota até a UMI-4.5.
  - O Worker limita por IP (10 por minuto, um balde só) `/api/auth/magic-link`, `/api/auth/magic-link/verify`, `/api/2fa/verify` e `/api/auth/login`. A lista fica em `cloudflare/rate-limit.ts`, com teste em `cloudflare/rate-limit.test.ts` (o Vitest passou a incluir `cloudflare/**/*.test.ts`).
  - Contratos OpenAPI curados: `requestMagicLink` e `verifyMagicLink`; o `login` virou `deprecated`, só com o 410. O cliente `packages/api-client` foi gerado de novo.
  - **Pendência:** a suíte `tests/api` (Playwright) ainda entra por `/api/auth/login` (`helpers/auth.ts`, `seed/setup.ts`, `fixtures.ts`) e já estava quebrada desde a migração 28. Precisa entrar por API key (decisão 18) numa subtarefa futura.
- **Atenção:** num banco com a migração 28 aplicada, não há como entrar pelo `/login` até a UMI-4.5. Por isso a `develop` não deve ser promovida para a `main` antes da UMI-4 terminar.
- **A UMI-4.2 manda o link sempre para o e-mail gravado no banco,** nunca para o texto digitado.

## Regras

- O login usa usuário e senha. O botão só envia com os dois campos preenchidos. Erros vêm da API (credencial inválida, 429 do limite do Worker).
- Depois do login, o app volta para a URL de origem (`lib/return-url.ts`, `consumeReturnUrl`).
- No 2FA, o *partial token* vai para o `sessionStorage` (`umami.partial-token`) e é apagado ao ler; recarregar a página manda de volta para `/login`. O partial token só vale em `/api/2fa/verify`.
- O OTP de 6 dígitos envia sozinho ao completar. Há um alternador para usar o código de backup.
- Bloqueio: 5 tentativas erradas bloqueiam por 15 min. A tela mostra a hora (`lockedUntil`) e desabilita o envio.
- **Senha padrão** (`admin`/`umami`, `lib/password.ts` `hasDefaultPassword`): o `App.tsx` abre o `PasswordChangeRequiredModal`, sem saída, e o conteúdo por baixo fica inerte (`pointer-events: none`, `aria-hidden`).
- **2FA obrigatório** (global, por time ou por usuário) e ainda não configurado: abre o `TwoFactorSetupModal required`, também sem saída.
- O logout chama a API **antes** de apagar o token local, e apaga mesmo se a API falhar.
- `/sso` só redireciona para caminho relativo (`/` sem `//` nem `:`).
- O token (JWT com `APP_SECRET`) fica em `localStorage['umami.auth']`, dura 30 dias e cai quando a senha muda (impressão `pwd`).
- O 2FA exige `TWO_FACTOR_ENCRYPTION_KEY`. Sem ela, a UI mostra "não configurado" e desabilita os switches.
- O Worker limita `/api/auth/magic-link`, `/api/auth/magic-link/verify` e `/api/2fa/verify` (e o antigo `/api/auth/login`) a 10 por minuto por IP, num balde só (`cloudflare/rate-limit.ts`).
- Com `DISABLE_LOGIN` ou `CLOUD_MODE`, `/login`, `/login/two-factor` e `/logout` não renderizam.

## Testes existentes

- E2E: `tests/e2e/admin.setup.ts` (login) e `login.spec.ts`, com `data-test` `input-username`, `input-password` e `button-submit`.
- Unitários: `LoginTwoFactorPage.test.tsx`, `OtpInput.test.tsx` e `PasswordChangeRequiredModal.test.tsx`.
