# Estrutura do app e navegação

## Peças

| Peça | Arquivo | Conteúdo hoje |
|---|---|---|
| Grid do app | `app/(main)/App.tsx` | Duas colunas no `lg` (SideNav \| conteúdo); no celular, uma linha com o `MobileNav` em cima. Também abre o modal bloqueante de 2FA obrigatório (`TwoFactorSetupModal required`) e o `UpdateNotice`. No Cloud, com a assinatura do time em atraso, o dono vai para a cobrança e os demais veem "This team is temporarily unavailable" no lugar do conteúdo. Não existe modal de troca de senha: o login é só por link mágico |
| SideNav | `app/(main)/SideNav.tsx` | 240 px, ou 60 px recolhida (estado global `sidenav-collapsed`, com tooltip em cada item). O conteúdo muda com a rota: **principal** (Dashboard, só fora de time; Boards; Websites; Links; Pixels), **site** (`WebsiteNav`), **settings** (`SettingsNav`) ou **admin** (`AdminNav`). O `UserButton` fica embaixo |
| TopNav | `app/(main)/TopNav.tsx` | Barra sticky com o `TeamsButton` (troca a conta ou o time) e, conforme a rota, o seletor da entidade (`WebsiteSelect`, `LinkSelect`, `PixelSelect`, `BoardSelect`) |
| MobileNav | `app/(main)/MobileNav.tsx` | Gaveta (`MobileMenuButton`) com os mesmos menus e o logo no centro |
| WebsiteNav | `websites/[websiteId]/WebsiteNav.tsx`, `components/hooks/useWebsiteNavItems.tsx` | "Voltar" e 5 seções: **Traffic** (Overview, Events, Sessions, Compare, Breakdown), **Behavior** (Goals, Funnels, Journeys, Retention, Replays, Heatmaps), **Audience** (Segments, Cohorts), **Growth** (UTM, Revenue, Attribution), **Monitoring** (Realtime, Performance, Errors). Trocar de seção limpa `search, page, event, compare, view, unit, excludeBounce` |
| SettingsNav | `settings/SettingsNav.tsx` | Voltar, Preferences, Profile, Teams, Security, API keys |
| AdminNav | `admin/AdminNav.tsx` | Voltar, Users, Websites, Teams, Security |
| UserButton | `components/input/UserButton.tsx` | Menu: Settings, Language (submenu), Theme (Light/Dark), Admin (só admin), Logout |
| TeamsButton | `components/input/TeamsButton.tsx` | "Minha conta", lista de times, "Manage teams" (→ `/settings/teams`) |
| Contêineres | `components/common/PageBody.tsx` (max 1320 px), `PageHeader.tsx`, `SectionHeader.tsx`, `Panel.tsx`, `GridRow.tsx` | Largura, título e ações de cada página |
| UpdateNotice | `app/(main)/UpdateNotice.tsx` | Aviso de versão nova: só para admin, em produção, sem `DISABLE_UPDATES` nem `PRIVATE_MODE`, fora de `/share` |

## Regras

- Contexto de time: toda rota existe também com o prefixo `/teams/{teamId}`. Os links usam `renderUrl()` para manter o prefixo. O último time fica em `localStorage` (`LAST_TEAM_CONFIG`); se o time não carrega, o app limpa esse valor e volta para `/`.
- "Dashboard" só aparece fora do contexto de time.
- "Admin" só aparece para admin e fora do Cloud.
- Escolher uma entidade no seletor da TopNav navega para ela.
- O tema muda pelo UserButton ou em Preferences (`useTheme()` do zen, chave `theme` no localStorage, padrão `light`).
- O idioma muda pelo UserButton, em Preferences ou com `?locale=xx-XX`. O RTL é aplicado no `<html dir>` (`lib/lang.ts`).
- Páginas de erro: `app/not-found.tsx` (404), `app/(main)/error.tsx` (erro com "Refresh") e `components/common/ErrorBoundary.tsx`. Site, link ou pixel apagado mostra tela em branco dentro do shell.

## Textos fixos fora do i18n

"Manage teams", "Light"/"Dark", "Clicks"/"Scroll", "This team is temporarily unavailable" e os rótulos do registro de boards. Se o redesign tocar neles, eles viram chaves de mensagem.

## Testes existentes

`MobileNav.test.tsx`, `TopNav.test.tsx`, `UserButton.test.tsx`, `MenuButton.test.tsx`, `WebsiteSelect.test.tsx` e `error.test.tsx`; `data-test` `button-profile`.

## Redesign

O layout aprovado do shell (grid, sidebar, breadcrumb, menus, gaveta e estados globais) está em [`design/l5-shell/README.md`](../../design/l5-shell/README.md).
