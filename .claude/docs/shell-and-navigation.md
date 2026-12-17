# Estrutura do app e navegação

## Peças

| Peça | Arquivo | Conteúdo hoje |
|---|---|---|
| Grid do app | `app/(main)/App.tsx` | Duas colunas no `lg` (Sidebar \| barra e conteúdo); abaixo de 1024, uma coluna só, com a barra e o ☰. O `SkipLink` é o primeiro foco. Também abre o modal bloqueante de 2FA obrigatório (`TwoFactorSetupModal required`) e o `UpdateNotice`. No Cloud, com a assinatura do time em atraso, o dono vai para a cobrança e os demais veem "This team is temporarily unavailable" no lugar do conteúdo (no celular, com a barra em cima para abrir o menu). Não existe modal de troca de senha: o login é só por link mágico |
| Sidebar | `components/shell/Sidebar.tsx` (+ `NavItem`, `NavSection`, `BackNavItem`, `MainNav`, `nav.tsx`) | 240 px na altura toda, ou 64 px recolhida (estado global `sidenav-collapsed`, sem lembrar, com tooltip em cada item). O conteúdo muda com a rota (`getNavContext`): **site** (`WebsiteNav`), **settings** (`SettingsNav`), **admin** (`AdminNav`) ou **principal** (Dashboard, só fora de time; Boards; Websites; Links; Pixels). O `UserButton` fica no rodapé fixo (o cartão do usuário é da E1.2) |
| TopBar | `components/shell/TopBar.tsx` (+ `Crumbs.tsx`, `breadcrumb.ts`) | Barra de 56 px, sticky, com o breadcrumb Time ▾ / Entidade ▾ / Página: o `TeamsButton` (troca a conta ou o time), o seletor da entidade (`WebsiteSelect`, `LinkSelect`, `PixelSelect`, `BoardSelect`) e o rótulo do item ativo da sidebar. Abaixo de 1024, o ☰ abre a gaveta |
| MobileDrawer | `components/shell/MobileDrawer.tsx` | Gaveta de 288 px (Sheet do zen pela esquerda) com a mesma `Sidebar`, o time e a entidade no topo e o ✕ no lugar do botão de recolher |
| WebsiteNav | `websites/[websiteId]/WebsiteNav.tsx`, `components/hooks/useWebsiteNavItems.tsx`, `components/shell/websiteNavGroups.ts` | "Voltar" e 5 grupos recolhíveis (abertos por padrão; os fechados ficam em `localStorage`, chave `umami.website-nav.closed`): **Traffic** (Overview, Events, Sessions, Compare, Breakdown, Search Console só no Cloud), **Behavior** (Goals, Funnels, Journeys, Retention, Replays, Heatmaps), **Audience** (Segments, Cohorts), **Growth** (Google Ads só no Cloud, UTM, Revenue, Attribution), **Monitoring** (Realtime, Performance, Errors). Os itens do Cloud levam o selo "nuvem". Trocar de seção limpa `search, page, event, compare, view, unit, excludeBounce` (`WEBSITE_NAV_RESET_PARAMS`) |
| SettingsNav | `settings/SettingsNav.tsx` | O "Voltar" no topo e dois grupos de `getSettingsNav` (que devolve `NavGroup[]`): **Configurações** (Preferências, Perfil, Equipes, Segurança) e **Conexões** (Chaves de API, MCP, SDKs, API; UMI-33). O item ativo e o breadcrumb da `TopBar` usam `flattenNav`, com os 8 itens em ordem e o casamento por `contains`. MCP, SDKs e API somem no `cloudMode` |
| AdminNav | `admin/AdminNav.tsx` | Voltar e o grupo "Administrador" (`label.admin`): Users, Websites, Teams, Security |
| UserButton | `components/input/UserButton.tsx` | Menu: Settings, Language (submenu), Theme (Light/Dark), Admin (só admin), Logout |
| TeamsButton | `components/input/TeamsButton.tsx` | Primeiro nível do breadcrumb: "Minha conta", lista de times, "Manage teams" (→ `/settings/teams`) |
| Contêineres | `components/common/PageBody.tsx` (até 1.152 px; `variant="form"` 768 px), `PageHeader.tsx`, `SectionHeader.tsx`, `Panel.tsx`, `GridRow.tsx` | Largura, título e ações de cada página |
| UpdateNotice | `app/(main)/UpdateNotice.tsx` | Aviso de versão nova: só para admin, em produção, sem `DISABLE_UPDATES` nem `PRIVATE_MODE`, fora de `/share` |

## Regras

- Contexto de time: toda rota existe também com o prefixo `/teams/{teamId}`. Os links usam `renderUrl()` para manter o prefixo. O último time fica em `localStorage` (`LAST_TEAM_CONFIG`); se o time não carrega, o app limpa esse valor e volta para `/`.
- "Dashboard" só aparece fora do contexto de time.
- "Admin" só aparece para admin e fora do Cloud.
- Escolher uma entidade no seletor do breadcrumb navega para ela, com o time e sem a query; sem valor, nada acontece (`getEntityHref`).
- O último nível do breadcrumb é o rótulo do item ativo da sidebar. Sem item ativo, ou em link, pixel e board (onde o item ativo é a lista), o breadcrumb termina na entidade (`getPageCrumb`).
- Item ativo: pelo começo do caminho no principal e no admin; pelo caminho que contém o do item em configurações; pelo fim do caminho no site (Errors continua ativo no detalhe de um erro).
- Abaixo de 768, a barra mostra só o último nível do breadcrumb; de 768 a 1023, o breadcrumb inteiro e o ☰.
- O tema muda pelo UserButton ou em Preferences (`useTheme()` do zen, chave `theme` no localStorage, padrão `light`).
- O idioma muda pelo UserButton, em Preferences ou com `?locale=xx-XX`. O RTL é aplicado no `<html dir>` (`lib/lang.ts`).
- Páginas de erro: `app/not-found.tsx` (404), `app/(main)/error.tsx` (erro com "Refresh") e `components/common/ErrorBoundary.tsx`. Site, link ou pixel apagado mostra tela em branco dentro do shell.

## Textos fixos fora do i18n

"Manage teams", "Light"/"Dark", "Clicks"/"Scroll", "This team is temporarily unavailable" e os rótulos do registro de boards. Se o redesign tocar neles, eles viram chaves de mensagem.

## Testes existentes

`components/shell/nav.test.ts`, `website-nav.test.ts`, `breadcrumb.test.ts`, `sidebar.css.test.ts`, `topbar.css.test.ts`; `components/common/page.css.test.ts`; `UserButton.test.tsx`, `MenuButton.test.tsx`, `WebsiteSelect.test.tsx` e `error.test.tsx`; `data-test` `button-profile`. `TopNav.test.tsx` e `MobileNav.test.tsx` saíram com os componentes (as regras deles estão nos testes de `components/shell`).

## Redesign

A E1.1 (UMR-8) já está no código (PRs 106, 107, 109, 110 e 111). O layout aprovado do shell (grid, sidebar, breadcrumb, menus, gaveta e estados globais) está em [`design/l5-shell/README.md`](../../design/l5-shell/README.md).
