# Mapa de telas e tarefas do redesign

Cada linha é uma tarefa no Kaneo (projeto **Umami · Redesign do painel**, `UMR`). O título da tarefa começa com o código da etapa (ex.: `E2.1`), e a tabela traz também o número no Kaneo (`UMR-n`). As relações "bloqueia" da cadeia principal (E0 → E1.1 → E2.1 → E3.1 → E4.1/E6.1, e E1.1 → E7.1/E7.7) estão no Kaneo; as demais dependências estão na seção "Depende de" de cada tarefa. A tarefa traz o contexto, como chegar, o que a tela faz, os critérios de aceite (a função original) e como testar. As regras de cada área ficam nos docs de [`../docs/`](../docs/).

**Ordem:** E0 → E1 → E2.1 (o login é a primeira tela de ponta a ponta) → as demais etapas, uma tela por vez. Dentro de uma etapa, a ordem da tabela é a sugerida.

## Fluxo do usuário (como as telas se encadeiam)

```
/  ──sem token──▶ /login ──2FA──▶ /login/two-factor
                     │                    │
                     └────────┬───────────┘
                              ▼
          [modais bloqueantes: senha padrão / 2FA obrigatório]
                              ▼
                 /websites (ou /teams/{id}/websites)
   ┌──────────────┬───────────┼────────────┬──────────────┬─────────────┐
   ▼              ▼           ▼            ▼              ▼             ▼
/dashboard     /boards   /websites/{id}  /links        /pixels     menu do usuário
(painel        (lista,   (painel do      (lista,       (lista,     ├ /settings/* (preferências,
 pessoal)       board,    site + 23       analytics,    analytics,  │  perfil, times, segurança,
                design,   seções)         edição)       edição)     │  chaves de API)
                edição)       │                                     ├ /admin/* (usuários, sites,
                              └▶ /websites/{id}/settings            │  times, segurança)
                                 (dados, código, mapas de calor,    ├ idioma / tema
                                  shares, perigo)                   └ /logout ──▶ /login
Público: /share/{slug}/… (site, board, link ou pixel)   Erros: 404 e erro de página
```

**Recuperação de senha não existe** no Umami (nem cadastro ou assistente de setup). Criá-la seria funcionalidade nova, fora do escopo do redesign. Ver [`../docs/auth.md`](../docs/auth.md).

## E0 · Design system

| Código | Tarefa | Entrega |
|---|---|---|
| E0.1 · UMR-1 | Diagnóstico do visual atual e decisões do design system | Tabela "onde estamos", decisões técnicas e criação do arquivo do FigCraft |
| E0.2 · UMR-2 | Fundação: tokens de cor, tipografia, espaçamento, raios, sombras e movimento | `--zen-*` mapeados nos tokens do Sentinel (claro e escuro); fontes; teste de contraste |
| E0.3 · UMR-3 | Componentes base | Botões, campos, selects, checkbox, switch, segmented, badges, tags e avatar |
| E0.4 · UMR-4 | Superfícies e dados | Card, métrica, tabela/DataGrid, paginação, abas, lista de descrição, vazio e skeleton |
| E0.5 · UMR-5 | Feedback e sobreposições | Alerta, toast, modal, confirmação (inclusive a digitada), menu, tooltip e gaveta |
| E0.6 · UMR-6 | Componentes de analytics | Seletor de período, filtros, chips, gráficos (Chart.js), mapa e barra de métricas |
| E0.7 · UMR-7 | Regras de layout, galeria e teste de padrões | Largura máxima, grid, breakpoints, galeria dev e teste que barra valores soltos |

## E1 · Estrutura do app

| Código | Tarefa | Telas / peças | Doc |
|---|---|---|---|
| E1.1 · UMR-8 | Shell do app | SideNav (principal, site, settings, admin), TopNav, breadcrumb, MobileNav, PageBody/PageHeader | `shell-and-navigation.md` |
| E1.2 · UMR-9 | Menu do usuário e troca de time | UserButton (idioma, tema, admin, sair), TeamsButton | `shell-and-navigation.md` |
| E1.3 · UMR-10 | Modais bloqueantes do primeiro acesso | PasswordChangeRequiredModal, TwoFactorSetupModal obrigatório | `auth.md` |
| E1.4 · UMR-11 | Aviso de versão, erro e 404 | UpdateNotice, `not-found.tsx`, `(main)/error.tsx`, ErrorBoundary | `shell-and-navigation.md` |

## E2 · Autenticação

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E2.1 · UMR-12 | Login (ponta a ponta; remove o login antigo), com a tela dividida e o painel animado no desktop | `/login`, `/login/magic-link` | `auth.md` |
| E2.2 · UMR-13 | Login com 2FA | `/login/two-factor` | `auth.md` |
| E2.3 · UMR-14 | Telas de transição | `/`, `/logout`, `/sso` | `auth.md` |

## E3 · Sites

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E3.1 · UMR-15 | Lista de sites e "Add website" | `/websites` | `websites.md` |
| E3.2 · UMR-16 | Configurações do site: dados gerais e código de rastreio (subtarefas E3.2.1 · UMR-193, feita, PR 137, moldura: coluna, cabeçalho, breadcrumb e cartões; e E3.2.2 · UMR-194, feita, PR 139, cartões Dados do site e Código. A E3.3, a E3.4 e a E3.5 dependem só da UMR-193) | `/websites/{id}/settings` | `websites.md` |
| E3.3 · UMR-17 | Configurações do site: mapas de calor (subtarefa E3.3.1 · UMR-195, feita, PR 140; depende da E3.2.1 · UMR-193; o replay sai na UMI-43; em produção, só com a UMI-48) | idem | `websites.md` |
| E3.4 · UMR-18 | Configurações do site: compartilhamentos (subtarefas E3.4.1 · UMR-197, feita, PR 145, cartão e linha de link; e E3.4.2 · UMR-199, feita, PR 147, formulário e exclusão; depende da UMR-193) | idem | `websites.md`, `sharing.md` |
| E3.5 · UMR-19 | Configurações do site: transferir, resetar e excluir (subtarefas E3.5.1 · UMR-196, feita, PR 141, cartão e regra, e E3.5.2 · UMR-198, feita, PR 144, diálogos; dependem da E3.2.1 · UMR-193; os defeitos herdados estão na UMI-49) | idem | `websites.md` |

**Layout aprovado (L7, UMR-87):** quadros e textos em [`design/l7-sites/`](../../design/l7-sites/README.md). A L7.1 vale para a E3.1, a L7.2 para a E3.2 e a E3.3, e a L7.3 para a E3.4 e a E3.5. Única mudança de função aprovada: o modal "Adicionar site" mostra o código de rastreamento depois de salvar (E3.1).

## E4 · Painel do site

| Código | Tarefa | URL (`/websites/{id}` + …) | Doc |
|---|---|---|---|
| E4.1 · UMR-20 | Cabeçalho do site e controles (subtarefas em série: E4.1.1 · UMR-201, feita, PR 150, identidade e "Editar"; E4.1.2 · UMR-202, controles no cabeçalho num bloco só, por `getWebsiteControls`; E4.1.3 · UMR-203, "Comparar com" na linha dos filtros, bloqueia a UMR-24. As seções da E4.2 em diante só começam depois do merge da UMR-202. A exceção é a UMR-208, que mexe só no `WebsiteChart.tsx` e em `src/lib/annotations.ts`) | todas as seções | `website-analytics.md` |
| E4.2 · UMR-21 | Visão geral: métricas, gráfico, anotações e drill-down (subtarefas: E4.2.1 · UMR-208, nota de dia inteiro no gráfico por hora, que pode rodar junto com a E4.1; E4.2.2 · UMR-209, cartão único de métricas e gráfico, depois da UMR-202; E4.2.3 · UMR-210, lista de notas, permissão e share; E4.2.4 · UMR-211, formulário e exclusão. A E4.2 é dona do `WebsitePage`) | (overview) | `website-analytics.md` |
| E4.3 · UMR-22 | Visão geral: painéis, mapa, tráfego semanal e visão expandida (subtarefas, todas depois da UMR-202: E4.3.1 · UMR-205, grade de 12 colunas e painéis sem os 570 px; E4.3.2 · UMR-206, "Online agora" no cartão Países, depois da UMR-205; E4.3.3 · UMR-207, visão expandida de site, links e pixels, que pode rodar junto com elas. Roda junto com a E4.2, sem tocar no `WebsitePage`) | (overview) | `website-analytics.md` |
| E4.4 · UMR-23 | Tempo real | `/realtime` | `website-analytics.md` |
| E4.5 · UMR-24 | Comparação de períodos | `/compare` | `website-analytics.md` |
| E4.6 · UMR-25 | Eventos | `/events` | `website-analytics.md` |
| E4.7 · UMR-26 | Sessões | `/sessions` | `website-analytics.md` |
| E4.8 · UMR-27 | Perfil da sessão (página e modal) | `/sessions/{id}`, `?session=` | `website-analytics.md` |

**Layout (L8, UMR-88):** quadros, textos e as quatro mudanças de função aprovadas em [`design/l8-painel-do-site/`](../../design/l8-painel-do-site/README.md). A L8.1 vale para a E4.1 à E4.3, a L8.2 (notas e visão expandida) para a E4.2 e a E4.3, a L8.3 para a E4.4 e a E4.5, a L8.4 para a E4.6 e a L8.5 para a E4.7 e a E4.8.

## E5 · Análises do site

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E5.1 · UMR-28 | Breakdown | `/breakdown` | `reports.md` |
| E5.2 · UMR-29 | Metas | `/goals` | `reports.md` |
| E5.3 · UMR-30 | Funis | `/funnels` | `reports.md` |
| E5.4 · UMR-31 | Jornadas | `/journeys` | `reports.md` |
| E5.5 · UMR-32 | Retenção | `/retention` | `reports.md` |
| E5.6 · UMR-33 | UTM | `/utm` | `reports.md` |
| E5.7 · UMR-34 | Receita | `/revenue` | `reports.md` |
| E5.8 · UMR-35 | Atribuição | `/attribution` | `reports.md` |
| E5.9 · UMR-36 | Desempenho | `/performance` | `reports.md` |
| E5.10 · UMR-37 | Erros: lista | `/errors` | `reports.md` |
| E5.11 · UMR-38 | Erros: detalhe | `/errors/{issueId}` | `reports.md` |
| ~~E5.12 · UMR-39~~ | Gravações: lista e salvas. **Cancelada:** o replay sai do produto (UMI-43) | ~~`/replays`~~ | `reports.md` |
| ~~E5.13 · UMR-40~~ | Gravações: player. **Cancelada** (UMI-43) | ~~`/replays/{id}`~~ | `reports.md` |
| E5.14 · UMR-41 | Mapas de calor | `/heatmaps` | `reports.md` |
| E5.15 · UMR-42 | Segmentos | `/segments` | `reports.md` |
| E5.16 · UMR-43 | Coortes | `/cohorts` | `reports.md` |

**Layout (L9, UMR-89):** quadros, textos e as mudanças de função aprovadas em [`design/l9-analises-do-site/`](../../design/l9-analises-do-site/README.md). A L9.1 vale para a E5.2 e a E5.3, a L9.2 para a E5.1, a E5.4 e a E5.5, a L9.3 para a E5.6 à E5.8, a L9.4 para a E5.9 à E5.11, a L9.5 para a E5.14 e a L9.6 para a E5.15 e a E5.16.

## E6 · Links, pixels, boards e painel pessoal

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E6.1 · UMR-44 | Links: lista | `/links` | `links-pixels-boards.md` |
| E6.2 · UMR-45 | Links: analytics | `/links/{id}` | idem |
| E6.3 · UMR-46 | Links: edição e compartilhamento | `/links/{id}/edit` | idem |
| E6.4 · UMR-47 | Pixels: lista | `/pixels` | idem |
| E6.5 · UMR-48 | Pixels: analytics | `/pixels/{id}` | idem |
| E6.6 · UMR-49 | Pixels: edição e compartilhamento | `/pixels/{id}/edit` | idem |
| E6.7 · UMR-50 | Boards: lista | `/boards` | idem |
| E6.8 · UMR-51 | Boards: visualização | `/boards/{id}` | idem |
| E6.9 · UMR-52 | Boards: editor de layout e seleção de componentes | `/boards/{id}/design` | idem |
| E6.10 · UMR-53 | Boards: edição de dados e compartilhamento | `/boards/{id}/edit` | idem |
| E6.11 · UMR-54 | Painel pessoal: visualização e edição | `/dashboard`, `/dashboard/edit` | idem |

**Layout (L10, UMR-90):** quadros, textos e as mudanças de função aprovadas em [`design/l10-links-pixels-quadros/`](../../design/l10-links-pixels-quadros/README.md). A L10.1 vale para a E6.1 à E6.6, a L10.2 para a E6.7 e a E6.10, a L10.3 para a E6.8 e a visualização da E6.11, e a L10.4 para a E6.9 e a edição da E6.11. Na interface, *board* é "quadro" e "painel" é só o pessoal.

## E7 · Configurações, times e admin

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E7.1 · UMR-55 | Preferências | `/settings/preferences` | `settings-teams-admin.md` |
| E7.2 · UMR-56 | Perfil | `/settings/profile` | idem |
| E7.3 · UMR-57 | Segurança: 2FA e sessões | `/settings/security` | idem, `auth.md` |
| E7.4 · UMR-58 | Chaves de API | `/settings/api-keys` | idem |
| E7.5 · UMR-59 | Times: lista, criar e entrar | `/settings/teams`, `/teams` | idem |
| E7.6 · UMR-60 | Time: configurações e membros | `/settings/teams/{id}`, `/admin/teams/{id}` | idem |
| E7.7 · UMR-61 | Admin: usuários | `/admin/users` | idem |
| E7.8 · UMR-62 | Admin: detalhe do usuário | `/admin/users/{id}` | idem |
| E7.9 · UMR-63 | Admin: sites | `/admin/websites` | idem |
| E7.10 · UMR-64 | Admin: times | `/admin/teams` | idem |
| E7.11 · UMR-65 | Admin: segurança | `/admin/security` | idem |

**Layout (L11, UMR-91):** quadros, textos e as mudanças de função aprovadas em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md). A L11.1 vale para a E7.1 à E7.4, a L11.2 para a E7.5 e a E7.6, e a L11.3 para a E7.6 (no admin) e a E7.7 à E7.11. Na interface, *team* é "equipe". Não há senha: a troca de senha saiu na UMI-4.6.

**Conexões (funcionalidade nova).** O grupo Conexões da sidebar de Configurações tem Chaves de API (E7.4, que muda de grupo e vem primeiro, com a mesma URL), MCP, SDKs e API. As três páginas novas foram desenhadas na L12 (UMR-108; quadros em [`design/l12-conexoes/`](../../design/l12-conexoes/README.md)) e foram implementadas na UMI-30 (subtarefas UMI-31 a 37 e UMI-56; PRs 152 a 158 na `develop`, 2026-12-17), não numa tarefa `E*`:

| Layout | Tarefa | URL | Doc |
|---|---|---|---|
| L12.1 · UMR-109 | MCP e o grupo Conexões | `/settings/connections/mcp` | `settings-teams-admin.md` |
| L12.2 · UMR-110 | SDKs | `/settings/connections/sdks` | idem |
| L12.3 · UMR-111 | API | `/settings/connections/api` | idem |

## E8 · Compartilhamento

| Código | Tarefa | URL | Doc |
|---|---|---|---|
| E8.1 · UMR-66 | Share de site | `/share/{slug}/…` | `sharing.md` |
| E8.2 · UMR-67 | Share de board, link e pixel | `/share/{slug}` | `sharing.md` |

**Layout (L11.4, UMR-137):** quadros, textos e a página do link que não existe mais em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md#páginas-compartilhadas-l114).

## E9 · Limpeza

| Código | Tarefa |
|---|---|
| E9.1 · UMR-68 | Restos do visual antigo, exceções do teste de padrões zeradas, código morto, axe (WCAG 2.2 AA) e conferência em 375, 768 e 1440 |

## Fora do redesign (não existem no fork)

Search Console e Google Ads (só Cloud), placeholders de upgrade e cobrança (só Cloud), `/console/{id}` (só com `ENABLE_TEST_CONSOLE`), `/settings/websites` (órfã) e SSO (precisa de Redis; a tela de transição entra na E2.3 só para não ficar com o visual antigo).
