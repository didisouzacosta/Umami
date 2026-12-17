# Configurações, times e admin

## Configurações do usuário (`app/(main)/settings/`)

| URL | Arquivo | O que faz |
|---|---|---|
| `/settings` | redirect (`next.config.ts`) | Vai para `/settings/preferences` |
| `/settings/preferences` | `preferences/PreferencesPage.tsx`, `PreferenceSettings` | Período padrão, fuso, formato de hora, idioma, tema e versão |
| `/settings/profile` | `profile/ProfilePage.tsx`, `ProfileHeader`, `ProfileSettings` | Usuário, e-mail e papel (só leitura). Sem e-mail, o aviso "Sem e-mail: não consegue entrar" |
| `/settings/teams` (e `/teams`) | `teams/TeamsSettingsPage.tsx`, `TeamsHeader`, `TeamsDataTable` | Meus times: Join (código de acesso), Create e uma tabela com nome, dono, membros e sites |
| `/settings/teams/{teamId}` | `teams/[teamId]/TeamSettings.tsx` | Time: editar (ID, nome, código de acesso com Regenerate), membros (editar papel, remover), Leave e excluir |
| `/settings/security` | `security/UserSecurityPage.tsx`, `SignOutEverywhereButton` | Liga ou desliga o 2FA (modais Setup, Success e Disable); desativar pede só o código TOTP. Painel "Sessões" com "Sair de todos os aparelhos". Não há troca de senha (UMI-4.6) |
| `/settings/api-keys` | `api-keys/ApiKeysPage.tsx`, `ApiKeysTable`, `ApiKeyAddForm` | Criar e excluir chaves de API |
| `/settings/connections/mcp` | `connections/mcp/McpPage.tsx` | Conexões › MCP: liga o servidor MCP (`/mcp`) a um assistente de IA (UMI-34). Ver [Conexões](#conexões-umi-30) |
| `/settings/connections/sdks` | `connections/sdks/SdksPage.tsx` | Conexões › SDKs: snippet do site, Node.js e apps (UMI-35) |
| `/settings/connections/api` | `connections/api/ApiPage.tsx` | Conexões › API: endereço base, autenticação, `curl`, rotas e recursos (UMI-36) |
| `/settings/websites` | `websites/WebsitesSettingsPage.tsx` | **Órfã:** nada aponta para ela |

## Conexões (UMI-30)

A sidebar de Configurações tem dois grupos (UMI-33): **Configurações** (Preferências, Perfil, Equipes, Segurança) e **Conexões** (Chaves de API, MCP, SDKs, API). Chaves de API é a mesma página e a mesma URL de antes, só mudou de grupo. As três páginas novas seguem a L12 (`design/l12-conexoes/`), somem no `cloudMode` e são comparadas pela suíte `conexoes` do `scripts/visual-compare.mjs` (com `scaleOf`: os quadros da L12 são 1x em 1440 e 768 e 2x em 375). O conteúdo de cada uma sai de funções puras em `src/lib/connections/` (`mcp.ts`, `sdks.ts`, `api.ts`), com testes; os blocos de código não são traduzidos.

### MCP (`/settings/connections/mcp`, UMI-34, L12.1)
Ensina a ligar o servidor MCP do Umami (`/mcp`) a um assistente de IA.
- **Estados:** o selo "Ligado" ou "Desligado" vem de `useConfig().mcpEnabled` (`MCP_ENABLED=1`). Desligado: um alerta warning e nenhum passo. "O que é MCP?" leva a modelcontextprotocol.io.
- **Passo 1 · chave:**
  - "Gerar chave" cria uma chave de API chamada "MCP · {data}" (data curta no idioma de quem usa) pela rota que já existia (`POST /api/me/api-keys`, a mesma da página Chaves de API) e atualiza a tabela de lá.
  - "Usar uma chave que já tenho" aceita uma chave começando com `umami_`, num campo mascarado por CSS que não é de senha, para o navegador não oferecer guardá-la.
  - A chave fica só no estado da página: sair perde a chave. Ela nunca vai para log, toast, URL do app ou armazenamento do navegador.
- **Passo 2 · cliente:** abas Claude, Claude Code, Cursor, VS Code e Outros (abaixo de 768 px, um `Select`).
  - Claude: URL e chave para copiar ("Chave de API" no conector personalizado) e o link para os Conectores do claude.ai.
  - Claude Code: o comando `claude mcp add`.
  - Cursor e VS Code: instalação em um clique por deep link, com o aviso de que a chave vai dentro do link.
  - Outros: a URL e o JSON `mcpServers`.
  - A URL do servidor é a origem atual mais o `BASE_PATH` mais `/mcp`.
- **"O que a IA consegue ver":** os 10 grupos das 23 ferramentas do `@umami/mcp`, três exemplos de pergunta e a lista completa num bloco recolhível. A lista fica fixa em `src/lib/connections/mcp.ts`, e um teste a confere contra o pacote.

### SDKs (`/settings/connections/sdks`, UMI-35, L12.2)
- Cabeçalho com o `WebsiteSelect` (`includeTeams` fora de time). O site escolhido fica só no estado da página (não vai para a URL) e começa pelo primeiro site da lista, contando os pessoais e os dos times. O ID dele preenche todos os exemplos.
- **Site** (selo HTML): o mesmo script das configurações do site (`useTrackingCode`, com o primeiro nome de `TRACKER_SCRIPT_NAME` e o `basePath`), a tabela "Opções do script" (`data-domains`, `data-exclude-search`, `data-tag`) e "Eventos" (`data-umami-event` e `umami.track`).
- **Node.js** (selo npm): `npm install @umami/node`, o exemplo `umami.init({ websiteId, hostUrl })` + `umami.track` e o link para a documentação no npm. O `hostUrl` é a origem mais o `basePath`, sem barra no fim.
- **Apps iOS e Android** (selo HTTP): sem SDK oficial. Swift | Kotlin (Swift aberto) com `POST {hostUrl}/api/send` (Kotlin sem biblioteca externa) e o alerta: sem User-Agent de navegador, o Umami trata o pedido como robô e descarta o evento.
- **Sem sites:** `EmptyPlaceholder` com "Adicionar site" (`WebsiteAddButton`), só para quem pode adicionar (`canAddWebsite`).

### API (`/settings/connections/api`, UMI-36, L12.3)
- **Endereço base:** `origin + basePath + /api`, copiável.
- **Autenticação:** o cabeçalho `Authorization: Bearer umami_…` de exemplo, o botão "Criar chave em Chaves de API" (`/settings/api-keys`, mantendo o time) e a nota de que o `/api` fica atrás do Cloudflare Access: fora do navegador, é preciso mandar também um service token nos cabeçalhos `CF-Access-Client-Id` e `CF-Access-Client-Secret` (decisão 4 da UMI-30). Também mostra as rotas que não aceitam chave, lidas de `API_KEY_BLOCKED_PATHS` (`src/lib/api-key-paths.ts`), a mesma lista que o servidor usa.
- **Primeiro pedido:** o `curl` com os cabeçalhos do Access e o JSON de resposta.
- **Rotas mais usadas:** 7 rotas, conferidas por teste contra os `route.ts`.
- **Mais recursos:** o `openapi.json` (gerado no build e servido como arquivo estático atrás do Access), o `@umami/api-client` no npm (publicado, 0.81.0) e a documentação oficial (`umami.is/docs/api`).

### Comparação visual (2026-12-17)
- MCP: todas as telas com 95% ou mais (menor: "Desligado" escuro, 95,22%).
- SDKs: 95,16% a 98,35% (menor: 768 escuro).
- API: claro 95,80% a 98,26%; **escuro abaixo de 95% em 375 (92,57%) e 768 (93,02%)**. A nota do Access explica só uma parte: o resto vem do padding do `PageBody` em 768 (24 contra 32 do quadro) e da altura do `CopyableValue` e do `CodeBlock` no celular (41 contra 50 px).
- Sidebar (L12.1, 1440): claro 98,23%, escuro **91,39%** por causa do "Voltar" mantido (decisão 8); sem ele, 98,06%.
- O quadro escreve "Times"; o rótulo pt-BR do app é "Equipes" e ficou.

## Admin (`app/(main)/admin/`, só admin e fora do Cloud)

| URL | Arquivo | O que faz |
|---|---|---|
| `/admin` | redirect | Vai para `/admin/users` |
| `/admin/users` | `users/UsersPage.tsx`, `UsersTable`, `UserAddForm` | Usuários: "Criar usuário" (nome, e-mail, papel) e uma tabela com nome, e-mail (sem e-mail: badge `warning` "Sem e-mail: não consegue entrar"), papel, data e o menu Editar/Excluir |
| `/admin/users/{id}` | `users/[userId]/UserPage.tsx`, `UserHeader`, `UserSettings` | Abas Details (`UserEditForm`: nome, e-mail com o mesmo aviso quando vazio, papel), Websites (`UserWebsites`) e Security (exigir ou resetar o 2FA) |
| `/admin/websites` | `websites/AdminWebsitesPage.tsx`, `AdminWebsitesTable` | Todos os sites: nome, domínio, dono, criado, Editar/Excluir |
| `/admin/teams` | `teams/AdminTeamsPage.tsx`, `AdminTeamsTable` | Todos os times: "Add team" (com dono) e CRUD |
| `/admin/teams/{id}` | `TeamSettings` (modo admin) | Time com "Add member" e o 2FA do time |
| `/admin/security` | `security/AdminSecurityPage.tsx` | Switch para exigir 2FA de todos |

## Regras

- **Preferências** (período, fuso, formato de hora, idioma, tema) são **locais ao navegador** (localStorage).
- O tema é escolhido no segmentado com texto Sistema, Claro e Escuro (`ThemeModeSelector`, E3.4.2), o mesmo do formulário de link e do compartilhar do quadro; nas Preferências fica com 250 px até a E7.1. O dono quer trocá-lo por três cartões com miniatura, o que pede grooming e layout no FigCraft antes do código.
- **Chave de API:** aparece **uma única vez**, logo depois de criada, com copiar.
- **Sem senha (UMI-4.6):** criar usuário pede nome, e-mail e papel; a coluna `password` recebe um valor aleatório. Ninguém troca senha, nem o admin. "Sair de todos os aparelhos" grava um valor aleatório novo e derruba todas as sessões do usuário.
- **Times:** entra-se por código de acesso. Criar exige não ser view-only (o admin escolhe o dono). Editar: admin, dono ou manager (não view-only). O código de acesso só aparece para quem edita. "Add member" só no admin. Papéis atribuíveis: manager, member, view-only. Leave para quem não é dono (fora do admin). Excluir: só o dono, digitando a confirmação.
- **Usuários:** papéis view-only, user, admin. O admin não muda o próprio papel. Resetar o 2FA de alguém pede confirmação digitada.
  - **E-mail na criação:** obrigatório e único (conferido também contra usuários apagados). Duplicado dá 400 `{ code: 'email-already-in-use' }`, que a tela traduz (`message.email-already-in-use`). Nome duplicado ainda dá o genérico "Requisição inválida", como no upstream.
  - **Corrida no índice único:** o P2002 vira o mesmo 400 em vez de 500 (`src/app/api/users/conflict.ts`).
  - **Quem troca o e-mail:** só o admin (decisão 15). O usuário comum não troca nem o próprio; o campo é ignorado. E-mail vazio na edição não mexe no campo, porque usuários antigos podem estar sem e-mail.
  - **Troca de e-mail:** apaga os Magic Links pendentes do usuário (`deleteMagicLinkTokens`).
  - **Quem devolve o e-mail:** `GET /api/admin/users`, `GET /api/users/{id}`, a criação e a edição devolvem o `email`, nunca o hash. Ele também aparece no `auth.user` (`/api/me`, `/api/auth/verify`), só para o próprio usuário.
  - **Exclusão (UMI-44):** só o admin, e nunca a si mesmo. Fora do modo Cloud, apaga também as equipes de que a pessoa é dona e todos os sites (os pessoais e os dessas equipes), com os dados. Sites de equipes em que ela é só membro continuam. Cada site é apagado na própria transação (`deleteWebsite`, até 2 minutos); se um falhar, o usuário continua existindo e a exclusão pode ser repetida.
- **2FA obrigatório:** global (`/admin/security`), por time (no admin do time) ou por usuário. Sem `TWO_FACTOR_ENCRYPTION_KEY`, mostra o erro de configuração e desabilita o switch.
- Código morto ou duplicado: `SettingsButton`, `ProfileButton`, `TeamWebsitesDataTable`, `WebsiteMenu`, `/settings/websites` (órfã) e `/teams` (repete `/settings/teams`). O redesign não precisa redesenhá-los; a limpeza deles é decidida na etapa final.

## Mudanças aprovadas no redesign (L11, ainda não implementadas)

O layout está em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md). As mudanças entram com as tarefas E7:

- **Preferências:** "Redefinir" só quando o valor difere do padrão, e o aviso de que valem só naquele navegador.
- **2FA da conta:** botão "Ativar" ou "Desativar" no lugar do switch. Os textos deixam de falar em senha.
- **Excluir usuário:** lista o que vai junto e pede `DELETE`. Na própria linha, a ação some.
- **Código de acesso novo:** aviso de que o antigo para de funcionar ao salvar e de que os membros continuam.
- **Membros:** editar e remover somem nos casos que a API recusa (papel igual ou maior).

## Testes existentes

- Unitários: `AdminTeamsTable.test.tsx` e os testes de rota de `api/users` e `api/me/sessions/revoke`. Saíram `ProfileSettings.test.tsx`, `PasswordEditForm.test.tsx` e `UserSecurityPage.test.tsx` (do upstream, quebraram na UMI-4.5 e 4.6).
- API (`tests/api`): admin, users, teams, account e two-factor. Criar usuário pede nome, e-mail e papel (e-mail repetido dá 400 `email-already-in-use`); só o admin troca o e-mail; "Sair de todos os aparelhos" derruba todas as sessões e mantém as API keys; desativar o 2FA pede só o código TOTP. A suíte entra por Magic Link plantado no banco (UMI-4.7).
