# Configurações, times e admin

## Configurações do usuário (`app/(main)/settings/`)

| URL | Arquivo | O que faz |
|---|---|---|
| `/settings` | redirect (`next.config.ts`) | Vai para `/settings/preferences` |
| `/settings/preferences` | `preferences/PreferencesPage.tsx`, `PreferenceSettings` | Período padrão, fuso, formato de hora, idioma, tema e versão |
| `/settings/profile` | `profile/ProfilePage.tsx`, `ProfileHeader`, `ProfileSettings` | Usuário e papel (só leitura) |
| `/settings/teams` (e `/teams`) | `teams/TeamsSettingsPage.tsx`, `TeamsHeader`, `TeamsDataTable` | Meus times: Join (código de acesso), Create e uma tabela com nome, dono, membros e sites |
| `/settings/teams/{teamId}` | `teams/[teamId]/TeamSettings.tsx` | Time: editar (ID, nome, código de acesso com Regenerate), membros (editar papel, remover), Leave e excluir |
| `/settings/security` | `security/UserSecurityPage.tsx`, `PasswordChangeButton`, `PasswordEditForm` | Trocar a senha e ligar ou desligar o 2FA (modais Setup, Success e Disable) |
| `/settings/api-keys` | `api-keys/ApiKeysPage.tsx`, `ApiKeysTable`, `ApiKeyAddForm` | Criar e excluir chaves de API |
| `/settings/websites` | `websites/WebsitesSettingsPage.tsx` | **Órfã:** nada aponta para ela |

## Admin (`app/(main)/admin/`, só admin e fora do Cloud)

| URL | Arquivo | O que faz |
|---|---|---|
| `/admin` | redirect | Vai para `/admin/users` |
| `/admin/users` | `users/UsersPage.tsx`, `UsersTable`, `UserAddForm` | Usuários: "Add user" (usuário, senha, papel) e uma tabela com menu Editar/Excluir |
| `/admin/users/{id}` | `users/[userId]/UserPage.tsx`, `UserHeader`, `UserSettings` | Abas Details (`UserEditForm`), Websites (`UserWebsites`) e Security (exigir ou resetar o 2FA) |
| `/admin/websites` | `websites/AdminWebsitesPage.tsx`, `AdminWebsitesTable` | Todos os sites: nome, domínio, dono, criado, Editar/Excluir |
| `/admin/teams` | `teams/AdminTeamsPage.tsx`, `AdminTeamsTable` | Todos os times: "Add team" (com dono) e CRUD |
| `/admin/teams/{id}` | `TeamSettings` (modo admin) | Time com "Add member" e o 2FA do time |
| `/admin/security` | `security/AdminSecurityPage.tsx` | Switch para exigir 2FA de todos |

## Regras

- **Preferências** (período, fuso, formato de hora, idioma, tema) são **locais ao navegador** (localStorage).
- **Chave de API:** aparece **uma única vez**, logo depois de criada, com copiar.
- **Senha:** mínimo de 8 caracteres. Trocar a senha invalida as outras sessões.
- **Times:** entra-se por código de acesso. Criar exige não ser view-only (o admin escolhe o dono). Editar: admin, dono ou manager (não view-only). O código de acesso só aparece para quem edita. "Add member" só no admin. Papéis atribuíveis: manager, member, view-only. Leave para quem não é dono (fora do admin). Excluir: só o dono, digitando a confirmação.
- **Usuários:** papéis view-only, user, admin. O admin não muda o próprio papel. Resetar o 2FA de alguém pede confirmação digitada.
- **2FA obrigatório:** global (`/admin/security`), por time (no admin do time) ou por usuário. Sem `TWO_FACTOR_ENCRYPTION_KEY`, mostra o erro de configuração e desabilita o switch.
- Código morto ou duplicado: `SettingsButton`, `ProfileButton`, `AdminWebsitePage`, `TeamWebsitesDataTable`, `WebsiteMenu`, `/settings/websites` (órfã) e `/teams` (repete `/settings/teams`). O redesign não precisa redesenhá-los; a limpeza deles é decidida na etapa final.

## Testes existentes

- E2E: `tests/e2e/user.spec.ts` (criar, editar e excluir usuário; `data-test` `dropdown-item-{viewOnly,user,admin}`).
- Unitários: `ProfileSettings.test.tsx`, `PasswordEditForm.test.tsx`, `UserSecurityPage.test.tsx` e `AdminTeamsTable.test.tsx`.
- API: admin, users, teams e two-factor em `tests/api`.
