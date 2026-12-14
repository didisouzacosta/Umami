# Links, pixels, boards e painel pessoal

## Links e pixels

| URL | Arquivo | O que faz |
|---|---|---|
| `/links` | `links/LinksPage.tsx`, `LinksDataTable`, `LinksTable` | Links curtos rastreados: "Add link" e uma tabela com nome, link curto, destino, sparkline 7d, criado e ações |
| `/links/{id}` | `links/[linkId]/LinkPage.tsx`, `LinkHeader`, `LinkControls`, `LinkMetricsBar`, `LinkPanels` | Analytics do link: header (Edit, abrir externo), controles, MetricsBar (visitantes, visitas, views), gráfico e painéis Sources, Environment, mapa e Location |
| `/links/{id}/edit` | `links/[linkId]/edit/LinkEditPage.tsx`, `LinkEditForm`, `LinkShareForm` | Nome, URL de destino, slug (9 caracteres, regenerável), preview e painel de shares |
| `/pixels`, `/pixels/{id}`, `/pixels/{id}/edit` | `pixels/*` | A mesma estrutura de links, para pixels (gif 1x1) |

Regras:

- O slug tem 9 caracteres e pode ser regerado. A URL de destino é validada (`isValidLinkUrl`) e não pode ser o próprio link curto.
- URL pública: `{LINKS_URL || origin/q}/{slug}` e `{PIXELS_URL || origin/p}/{slug}`. **No fork, `/q` e `/p` não estão liberados no Access** (ver `CLOUDFLARE.md`), então só funcionam para quem está logado.
- O analytics de link e pixel não tem "All time" nem dimensões de página (nem no `ExpandedViewModal`).
- Criar, editar e excluir: só quem não é view-only (`permissions/link.ts`, `pixel.ts`).

## Boards e painel pessoal

| URL | Arquivo | O que faz |
|---|---|---|
| `/dashboard` | `dashboard/DashboardViewPage.tsx`, `DashboardViewHeader` | Board pessoal (tipo `dashboard`, um por usuário): `BoardControls` e linhas e colunas de componentes. Botão "Design" |
| `/dashboard/edit` | `DashboardEditPage`, `DashboardEditHeader` | Editor do painel pessoal: adicionar, remover e reordenar linhas e colunas, escolher componentes, salvar |
| `/boards` | `boards/BoardsPage.tsx`, `BoardsDataTable`, `BoardsTable` | Lista: "Add board" (modal de 600 px) e uma tabela com nome, descrição, tipo, criado e ações (Design, Editar, Excluir) |
| `/boards/{id}` | `boards/[boardId]/BoardViewPage.tsx`, `BoardViewHeader`, `BoardViewBody/Row/Column`, `BoardComponentRenderer` | Mostra o board: título, descrição, entidade vinculada, botões Design, Edit e Clone, `BoardControls` |
| `/boards/{id}/design` | `boards/[boardId]/BoardEditPage.tsx`, `BoardEditHeader`, `BoardEditBody/Row/Column`, `BoardComponentSelect` | Editor visual da grade; modal de componente (grupos Traffic, Events, Behavior, Realtime, Growth, Revenue, Content) |
| `/boards/{id}/edit` | `boards/[boardId]/edit/BoardEditPage.tsx`, `BoardEditForm`, `BoardShareDialog` | Metadados (nome, descrição, tipo, entidade) e shares |

Regras:

- Criar um board leva ao Design. Tipos: `mixed`, `website`, `pixel`, `link` (e `dashboard` para o pessoal). Os tipos de entidade única exigem a entidade.
- O componente escolhido precisa ser compatível com o tipo de entidade (`lib/boardComponentCompatibility.ts`). Componentes de tipo desconhecido são descartados ao carregar (`sanitizeBoardParameters`).
- Componentes disponíveis (`boards/boardComponentRegistry.tsx`): WebsiteMetricsBar, EventsMetricsBar, Goal, Funnel, WebsiteChart, UTM, RealtimeHeader, RealtimeChart, RealtimeActiveUsers, RevenueMetricsBar, RevenueChart, RevenueMetricsTable, MetricsTable, WorldMap, WeeklyTraffic, EventsChart, EventProperties e TextBlock.
- O painel pessoal é único por usuário, existe só fora do contexto de time e ganha o nome "Dashboard" ao salvar.
- `BoardControls` usa a entidade do board ou a do primeiro componente.
- Ver um board: `canViewBoard`, ou share. Criar: quem não é view-only. Share de board nunca expõe sessões.

## Redesign (L10, UMR-90)

Layout em [`design/l10-links-pixels-quadros/`](../../design/l10-links-pixels-quadros/README.md). Mudanças de função
aprovadas em 2026-12-14, que valem quando a E6 for implementada (o código ainda não mudou):

- a altura da linha sai do editor (a visualização já ignora `row.size`); a largura das colunas continua;
- ações do editor sempre visíveis, sem depender do hover, e componente escolhido em dois passos;
- "Cancelar" só pergunta quando há mudança;
- editar layout, configurações, duplicar, adicionar e excluir somem para quem só pode ver;
- aviso de que trocar o slug ou o endereço faz o antigo parar de funcionar;
- em 768, até dois componentes por linha; em 375, um abaixo do outro.

## Testes existentes

Testes de API em `tests/api` (boards, links, pixels).
