# Painel do site: visão geral, tempo real, comparação, eventos e sessões

Todas as telas ficam em `app/(main)/websites/[websiteId]/` e usam o layout `WebsiteLayout` (com `WebsiteProvider`, `PageBody` e `WebsiteHeader`). O slot paralelo `@modal` intercepta `sessions/{id}` e `replays/{id}`.

## Controles comuns

`WebsiteControls.tsx`: botão Filter (modal `FilterEditForm` com as abas Fields, Segments, Cohorts, Event properties e Session data), `WebsiteDateFilter` (presets, período customizado em modal, setas, "VS" de comparação) e, conforme a tela, Export (zip), MonthFilter, Compare e o `FilterBar` (chips dos filtros ativos, com salvar como segmento).

### Cabeçalho do site (E4.1.1, UMR-201)

- O `WebsiteHeader` segue a L8 (`WebsiteHeader.module.css`, só tokens):
  - `SiteIcon` de 40 px, com a inicial quando não há favicon;
  - "N online" em cima do nome: leva ao Tempo real, fica sem link no share e some com 0;
  - o nome: leva à visão geral, fica sem link no share e quebra a linha quando é comprido;
  - o domínio decodificado (`decodePunycodeDomain`) embaixo, com reticências e o endereço inteiro no `title`;
  - à direita, o "Editar", só com o lápis (`outline`, `size="icon"`), com tooltip e `aria-label`.
- **Quem vê o "Editar"** (mudança de função aprovada na L8) é definido por `canEditWebsite` (`src/lib/websites.ts`), espelho do `canUpdateWebsite`:
  - o admin vê em qualquer site;
  - o view-only global não vê, nem como membro da equipe (o lápis da lista, `canEditWebsites`, mostra nesse caso);
  - no site pessoal, só o dono vê;
  - no site da equipe, vê o membro que não é só leitura. Enquanto os membros carregam, o lápis não aparece, e só a 1ª página de membros conta (UMI-47).
- **Onde nunca aparece:**
  - no share: o botão nem é montado, e o share não pede login nem a lista de membros;
  - em `/settings`: o cabeçalho continua sumindo.

  Quem barra de verdade é a API.

## Telas

| URL (`/websites/{id}` + ...) | Arquivo | O que faz |
|---|---|---|
| (overview) | `WebsitePage.tsx`, `WebsiteMetricsBar`, `WebsiteChart`, `WebsitePanels`, `ExpandedViewModal`, `annotations/*` | MetricsBar com variação, gráfico com `UnitFilter`, anotações e drill-down por barra; painéis com abas: Pages (Path/URL/Entry/Exit), Sources (Referrers/Channels), Environment (Browsers/OS/Devices), Location (Countries/Regions/Cities), `WorldMap` e `WeeklyTraffic`. "Ver mais" abre o `ExpandedViewModal` (`?view=`) |
| `/realtime` | `realtime/RealtimePage.tsx`, `RealtimeHeader`, `RealtimeLog`, `RealtimePaths`, `RealtimeReferrers`, `RealtimeCountries` | Últimos 30 min, atualiza a cada 10 s: contadores, gráfico por minuto, log, painéis e mapa |
| `/compare` | `compare/ComparePage.tsx`, `CompareTables` | Compara com o período anterior ou com o ano anterior: MetricsBar e gráfico em modo comparação, tabelas comparativas |
| `/events` | `events/EventsPage.tsx`, `EventsMetricsBar`, `EventsDataTable`, `EventProperties` | Abas Chart, Activity e Properties (lembradas em `umami.events.tab`), filtros de propriedade (`components/property-data/*`). Abre a sessão no `SessionModal` (`?session=`) |
| `/sessions` | `sessions/SessionsPage.tsx`, `SessionsDataTable`, `SessionProperties` | Abas Activity e Properties (`umami.sessions.tab`) |
| `/sessions/{sessionId}` | `sessions/[sessionId]/page.tsx` → `SessionProfile`; modal em `@modal/(.)sessions/[sessionId]` | Perfil da sessão: `SessionStats`, `SessionInfo`, abas Activity, Properties e Replays; excluir sessão |

## Regras

- O estado vive na URL: `date`, `offset`, `unit`, `compare`, filtros por coluna (`path`, `referrer`…), `epf{n}`/`spf{n}`, `segment`, `cohort`, `match`, `excludeBounce`, `view`, `session`, `replay`, `page` e `search`. Links compartilhados e o botão voltar dependem disso. O período padrão é `24hour` (`DATE_RANGE_CONFIG`).
- As setas de período somem em "All time" e no período customizado; avançar fica desabilitado quando o fim do período já passou de agora. "All time" só aparece se o site tem dados (`/daterange`).
- As datas do período usam o fuso da preferência, como os gráficos, e não o do navegador (regras em `src/lib/period.ts`).
- "Limpar tudo", na barra de filtros, tira só os filtros (campos, propriedades, segmento, coorte, correspondência e "Excluir rejeição") e volta à primeira página. Período, unidade, comparação e o resto da URL ficam.
- "Excluir rejeição" tem chip próprio, removível, que sozinho já mostra a barra de filtros.
- Na rosca, a partir da 13ª fatia (9ª no UTM) os itens são somados em "Outros"; a soma é igual ao total e a lista ao lado continua com todos os itens.
- O período personalizado grava `range:início:fim`, como antes; o calendário segue o idioma do painel.
- O editor de filtros grava na URL o mesmo que antes ao aplicar. "Redefinir" não desmarca "Excluir rejeição", como já era.
- A variação (`ChangeLabel`) só aparece com comparação e fora de "All time". Algumas métricas invertem a cor (`reverseColors`, ex.: bounce).
- Ao trocar período ou filtro, métricas e listas mantêm os números anteriores até os novos chegarem, com a barra de "atualizando"; o gráfico mostra o skeleton. Outro site, link ou pixel nunca mostra dados do anterior, e a busca que falha mostra o erro.
- O filtro de bounce só existe no overview. Os filtros de propriedade de evento, só em `/events`.
- O gráfico e a tabela de eventos mostram até 50 eventos. Os sufixos numéricos do nome da propriedade são preservados.
- O modal da sessão abre por `?session=` e fecha com `router.replace` sem rolar a página. Clicar fora fecha.
- Excluir sessão: só no Postgres (é o caso do fork), só para quem pode excluir o site (`canDelete`), nunca em share.
- O `ActiveUsers` do cabeçalho leva ao Realtime (sem link em share).
- "Quem está online" é a sessão com evento nos últimos 5 minutos. A regra fica em uma só função, em `src/lib/online.ts` (`getActiveSessions` e `getOnlineVisitors`), usada pelo `RealtimeLog` e pelo painel Online agora.
- `getRealtimeActivity` traz `city` e `region` nas duas bases (Postgres e ClickHouse); a rota só os devolve a quem tem acesso próprio (ver `sharing.md`).
- Os números animados (`MetricCard`, `ListTable`) respeitam reduced-motion (`hooks/useReducedMotion.ts`). Os gráficos do Chart.js ainda não conferem `prefers-reduced-motion`; o ajuste fica para a E0.6 (UMR-6).

## Testes existentes

`WebsiteChart.test.tsx`, `AnnotationsModal.test.tsx`, `CompareTables.test.tsx`, `SessionProfile.test.tsx`, `BarChart.test.tsx`, `DataGrid.test.tsx`, `FilterEditForm.test.tsx`, `FieldFilters.test.tsx`, `DatePickerForm.test.tsx` e `MetricLabel.test.tsx`.
