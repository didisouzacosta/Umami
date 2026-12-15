# Análises do site: relatórios, comportamento e audiência

Pastas: `app/(main)/websites/[websiteId]/(reports)/*`, `replays/`, `errors/`, `segments/` e `cohorts/`. Quase todas abrem com o `WebsiteControls` (ver [`website-analytics.md`](website-analytics.md)).

API em `src/app/api/websites/[websiteId]/{breakdown,goals,funnels,journeys,retention,utm,revenue,attribution,performance,errors,replays,heatmaps,segments}` e consultas em `src/queries/sql/*`. O layout novo de todas estas telas está em [`design/l9-analises-do-site/`](../../design/l9-analises-do-site/README.md).

| URL (`/websites/{id}` + ...) | Arquivo | O que faz |
|---|---|---|
| `/breakdown` | `(reports)/breakdown/BreakdownPage.tsx`, `Breakdown`, `FieldSelectForm` | Tabela dinâmica por campos: botão "Fields" (modal), painel de 900 px com tela cheia e download em CSV |
| `/goals` | `(reports)/goals/GoalsPage.tsx`, `Goal`, `GoalEditForm`, `GoalExpandedView` | Metas em cards (2 colunas): adicionar, editar, excluir e expandir |
| `/funnels` | `(reports)/funnels/FunnelsPage.tsx`, `Funnel`, `FunnelChart`, `FunnelEditForm`, `FunnelExpandedView` | Funis: adicionar, editar, excluir e expandir |
| `/journeys` | `(reports)/journeys/JourneysPage.tsx`, `Journey` (+ `Journey.module.css`) | Sankey de jornadas: passos, início e fim, visão All/Views/Events, tela cheia |
| `/retention` | `(reports)/retention/RetentionPage.tsx`, `Retention` | Retenção do mês escolhido no `MonthFilter` |
| `/utm` | `(reports)/utm/UTMPage.tsx`, `UTM` | Tabelas e gráficos por source, medium, campaign, content e term |
| `/revenue` | `(reports)/revenue/RevenuePage.tsx`, `Revenue`, `RevenueChart`, `RevenueMetricsBar`, `RevenueMetricsTable`, `RevenueSessionsDataTable` | Receita: moeda, gráfico por período ou acumulado, abas Source e Location |
| `/attribution` | `(reports)/attribution/AttributionPage.tsx`, `Attribution` | Atribuição: modelo, tipo e passo de conversão |
| `/performance` | `(reports)/performance/PerformancePage.tsx`, `Performance` (+ css) | Web Vitals |
| `/errors` | `errors/ErrorsPage.tsx`, `ErrorShared.tsx` | Issues de erro: cards de estatística, filtro de status e tabela |
| `/errors/{issueId}` | `errors/[issueId]/ErrorIssuePage.tsx` | Detalhe da issue: status, ocorrências e stack |
| `/replays` | `replays/ReplaysPage.tsx`, `ReplaysDataTable`, `SavedReplaysDataTable`, `ReplayModal`, `ReplayFilterButton` | Gravações: abas Replays e Saved (`umami.replays.tab`); abre o replay em modal (`?replay=`) |
| `/replays/{replayId}` | `replays/[replayId]/page.tsx` → `ReplayPlayback`, `ReplayPlayer` (rrweb), `ReplaySaveForm` | Player: retrato ou paisagem, anterior e próximo, atalhos de teclado, info da sessão, salvar |
| `/heatmaps` | `(reports)/heatmaps/HeatmapsPage.tsx`, `Heatmap` (+ css) | Cliques e rolagem por página: busca, Clicks/Scroll, tela cheia, modal da página |
| `/segments` | `segments/SegmentsPage.tsx`, `SegmentsDataTable`, `SegmentEditForm` | Segmentos salvos (filtros): CRUD |
| `/cohorts` | `cohorts/CohortsPage.tsx`, `CohortsDataTable`, `CohortEditForm` | Coortes (segmento `type=cohort`): ação, período e filtros; CRUD |

## Regras

- **Goals e Funnels:** as definições são salvas por site. "Add" fica escondido em share. Editar e excluir ficam no menu do card (`SavedDefinitionEditButton`). O criador mantém acesso enquanto puder ver o site; editar exige poder editar o site (`permissions/report.ts`).
- **Funil:** pelo menos 2 passos; janela > 0 (padrão 60 min); ordem estrita opcional; cada passo é página **ou** evento, com filtros de event data.
- **Retenção:** escolher mês ou ano no `MonthSelect` cai sempre no mês escolhido (antes, a partir do dia 29, a escolha podia pular para o mês seguinte).
- **Journeys:** de 2 a 7 passos (padrão 3); início e fim opcionais; a visão All/Views/Events muda o tipo de passo.
- **Retention:** sempre o mês inteiro do `MonthFilter`, sem o filtro de período comum.
- **Breakdown:** campo inicial `path`; a consulta só roda com ≥ 1 campo; download em CSV.
- **Attribution:** modelo first-click ou last-click; tipo página ou evento; trocar o tipo limpa o passo; sem passo, mostra `Empty`.
- **Revenue:** a moeda fica no localStorage (`CURRENCY_CONFIG`; padrão `DEFAULT_CURRENCY`, senão USD); o modo período/acumulado fica na URL (`?revenueChart=`).
- **Performance e Errors:** dependem de `data-performance` / `data-errors` no script. Status de issue: unresolved, resolved, ignored (badge warning, good, gray); só muda com `canUpdate`. Errors não tem o filtro geral (usa os filtros próprios: status, versão, ambiente, navegador e caminho) e não entra em share.
- **Replays (a remover):** em 2026-12-14 o dono decidiu tirar o replay por completo (UMI-43). Até lá as telas existem no código, mas não entram no redesign nem em tarefa nova. Os mapas de calor ficam: têm tabela e eventos próprios.
- **Replays e Heatmaps:** dependem do `recorder.js` e do `replayConfig` do site (ligado nas configurações do site). **No fork, `/recorder.js` e `/api/record` estão atrás do Access**, então em produção essas telas ficam vazias. Para desenhar e testar, use dados locais.
- **Segments e Cohorts:** sem filtro de período; tabela e modais de adicionar, editar e excluir.
- Os painéis grandes (Breakdown, Journeys, Heatmaps) têm 900 px e tela cheia.

## Testes existentes

`AttributionPage.test.tsx`, `FunnelExpandedView.test.tsx`, `GoalExpandedView.test.tsx`, `Journey.test.tsx`, `JourneysPage.test.tsx`, `Retention.test.tsx` e `SegmentEditForm.test.tsx`; testes de API em `tests/api` (reports, revenue, segments, replays, errors).
