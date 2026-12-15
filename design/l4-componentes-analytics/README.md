# L4 · Componentes de analytics (FigCraft)

Os quadros da fase de layout do redesign (UMR-84) estão no arquivo `design/umami-redesign.figcraft`, página **Componentes**:

- **Paleta e gráficos · Claro / Escuro** (L4.1);
- **Período e filtros · Claro / Escuro / 375** (L4.2);
- **Mapa, métricas e online · Claro / Escuro / 375** (L4.3).

O escuro usa instâncias dos mesmos componentes, no modo Escuro das variáveis. As decisões do grooming (de 1 a 18) estão
na tarefa do Kaneo. Tudo aqui é desenho: funções, estado na URL e regras de período não mudam. A única mudança de função
aprovada pelo dono é o painel **Online agora** (L4.3), que só lê dados que já existem.

**Regras que valem em todos os quadros** (de `.claude/redesign/design-system.md`):

- **Grid e espaço:** conteúdo de 1296 px em 12 colunas, com espaços só da escala do iOS (2, 4, 8, 12, 16, 24, 32, 48 e 64).
- **Cantos:** contínuos (`cornerSmoothing` 0,6) e concêntricos, com cápsula nos chips e selos.
- **Recuo interno mínimo e hover** em tudo que é interativo.
- **Tooltip único** para gráfico, mapa e tráfego semanal: o componente "Tooltip de gráfico", com as propriedades Título
  e Valor.

## L4.1 · Paleta e gráficos

`l4-1-paleta-graficos-claro.png`, `l4-1-paleta-graficos-escuro.png`

- **Paleta (variáveis `chart-1…12`):**
  - o accent vem em primeiro, com valores no claro e no escuro;
  - foi validada com o `validate_palette` da skill dataviz contra `surface` nos dois modos: ΔE ≥ 10 para daltonismo e
    ≥ 18 na visão normal;
  - no claro, laranja, amarelo e verde-água ficam abaixo de 3:1, então todo gráfico com mais de uma série tem legenda e
    lista ou tabela.
- **Gráfico principal:**
  - a legenda clicável fica à esquerda; a unidade (troca de visão da L2) e as anotações à direita;
  - as barras ficam em dois tons de accent;
  - a grade é horizontal, tracejada e em `border`;
  - os eixos ficam em caption `fg-subtle`;
  - os marcadores de anotação ficam no eixo.
- **Comparação (`/compare`):** o período anterior aparece em linha tracejada de 6/4 e 2 px, na cor da série. A linha é
  uma curva suave (`cubicInterpolationMode: 'monotone'`), sem pontos e com pontas arredondadas.
- **Rosca:** recorte de 70%, 2 px de `surface` entre as fatias e a legenda em lista.
- **Barras horizontais:** raio 4 na ponta.
- **Sparkline da tabela:** 88 × 24, com linha de 2 px em accent e área de 10%.
- **Estados:**
  - carregando: o skeleton da L2.3 na forma do gráfico;
  - vazio: o vazio compacto;
  - recarregando: a barra indeterminada de 2 px no topo do cartão.
- **Componentes:** "Gráfico de barras" e "Tooltip de gráfico".
- **No código (E0.6.1, UMR-153):**
  - a paleta está no `theme.css` (`--ds-chart-1…12`) e em `CHART_COLORS.light` e `.dark` (`src/lib/constants.ts`); quem
    desenha pega a cor com `getChartColor(theme, índice)` (`src/lib/colors.ts`);
  - da 13ª série em diante a cor é `border-strong`, o cinza de "Outros" na rosca;
  - o tooltip é o `src/components/charts/ChartTooltip.tsx`. O mapa e o tráfego semanal usam o mesmo cartão.
- **No código (E0.6.2, UMR-154):**
  - a forma das barras, da grade e dos eixos está em `src/components/charts/BarChart.tsx`, e vale para todos os gráficos
    de barras do app;
  - o cabeçalho (legenda à esquerda, controles à direita) é do `src/components/charts/Chart.tsx`; a legenda é o
    `src/components/metrics/Legend.tsx`, com um botão por série. A partir da quarta linha ela rola dentro dela;
  - a série escondida é guardada pelo nome: continua escondida quando o tema, a unidade ou os dados mudam;
  - a linha do período anterior vem de `getCompareStyle` (`src/lib/charts.ts`), e o movimento de `getAnimationOptions`;
  - a unidade é o `src/components/input/UnitFilter.tsx`, com as opções de `getUnitConfig`;
  - carregando e vazio mantêm o cabeçalho e entram no lugar das barras (`placeholder`);
  - nova busca (período, filtro ou moeda) mostra o skeleton, e não o gráfico anterior (E0.6.4, UMR-156).
- **No código (E0.6.3, UMR-155):**
  - a rosca é o `src/components/charts/PieChart.tsx`, com os itens em `data`. Depois do limite (12, e 8 no UTM) os itens
    viram uma fatia só, "Outros", em `border-strong`. A soma é do `groupSlices` (`src/lib/slices.ts`);
  - a lista da rosca esconde a fatia no clique. Onde a tela já tem uma lista com os mesmos itens, a rosca usa
    `showLegend={false}` e a lista (`ListTable`) ganha o ponto da cor. Nesse caso, o valor de "Outros" fica embaixo da
    rosca, como na L9.3;
  - as barras horizontais são o `src/components/charts/DistributionBarChart.tsx`: 16 px de barra e 8 px de vão. A altura
    vem da quantidade de linhas (`src/lib/horizontal-bars.ts`), e o nome que não cabe ganha reticências;
  - o minigráfico é o `src/app/(main)/websites/WebsiteSparkline.tsx`, com os pontos de `src/lib/sparkline.ts`.

## L4.2 · Período e filtros

`l4-2-periodo-filtros-{claro,escuro,375-claro,375-escuro}.png`

- **Seletor de período:**
  - um grupo unido ‹ [calendário · rótulo · fuso · ⌄] ›, com as propriedades Rótulo e Fuso;
  - o fuso é só leitura, em `fg-subtle`;
  - as setas somem em "Todos os períodos" e no personalizado, como hoje;
  - no `/compare`, o "vs" é seguido do select.
- **Lista de presets:** na ordem do `DateFilter`, com separadores e check no item selecionado.
- **Personalizado:**
  - modal M com dois meses e a troca "Apenas um dia / Período";
  - no celular, tela cheia com um mês só;
  - o novo set "Dia" tem os estados Padrão, Hover, Foco, Hoje, Selecionado, Início, Fim, Intervalo e Desabilitado.
- **Chips:**
  - cápsula `accent-subtle`, com a nova propriedade Operador (campo · operador · valor);
  - o × vira um botão de 20 px com hover (variante "Hover no remover");
  - a barra fica sem o fundo afundado;
  - "Salvar segmento" e "Limpar tudo" viram botões de ícone quiet, com tooltip.
  - **No código (E0.6.7, UMR-159):** `components/ds/FilterChip.tsx` (`FilterChipBar`, `FilterChip` e
    `FilterChipAction`), usado pela `FilterBar` e pela `PropertyFilterBar`. "Excluir rejeição" é um chip só com o nome.
- **Modal de filtros:**
  - modal G com as abas, a coluna de campos de 180 px e "Corresponder";
  - "Excluir rejeições" fica no cabeçalho;
  - no rodapé, Redefinir, Cancelar e Aplicar;
  - componente novo "Linha de filtro";
  - no celular, tela cheia com o botão + e o operador e o valor empilhados; as abas viram um Select de largura toda.
  - **No código (E0.6.8, UMR-160):**
    - a coluna de campos e as linhas são o `FilterFields` e o `FilterRow`, em `components/ds/FilterFields.tsx`. Eles
      servem ao modal de filtros, ao filtro de propriedade e aos formulários de segmento e de coorte;
    - as abas são o `FilterTabs` (`components/input/FilterTabs.tsx`). No celular, viram um Select, que some
      quando há uma aba só (link e pixel);
    - as abas e os campos de cada tela, e o que o Aplicar põe na URL, são funções de `src/lib/filter-editor.ts`;
    - a forma segue a largura do editor (`@container`), e não a da janela. Abaixo de 560 px, entram o + e o
      "Correspondência: …";
    - no desktop, cada coluna rola sozinha, com até 416 px. No celular, rola o corpo todo. Nos dois casos, o
      cabeçalho e o rodapé ficam parados;
    - o "Aba: sem fundo próprio" do quadro escuro não foi copiado: a aba fica sem fundo, como no claro.
- **No código (E0.6.5, UMR-157):**
  - o grupo unido é o `PeriodGroup` e a comparação é o `PeriodCompare`, em `src/components/input/WebsiteDateFilter.tsx`;
    o visual está em `src/components/input/DateFilter.module.css`;
  - o grupo só existe no painel do site, do link e do pixel. Em Preferências e na coorte, o `DateFilter` é um campo
    comum, sem calendário e sem fuso; na retenção, o `MonthSelect` são dois campos, mês e ano;
  - o fuso ("GMT−3"), as datas, as setas e o que muda na URL são funções de `src/lib/period.ts`;
  - no celular, o grupo ocupa a linha toda. O fuso some quando não cabe, e o rótulo nunca é cortado: ele quebra
    entre as datas;
  - a lista abre a 8 px do grupo, com 240 px. Abaixo de 1024 px, ela ocupa a tela toda;
  - o modal de período personalizado é a E0.6.6 (UMR-158), e os chips são da E0.6.7 em diante.
- **No código (E0.6.6, UMR-158):**
  - o modal é o `ds/Modal` M com `fillPhone`, aberto pelo `DateFilter`; o conteúdo é o
    `src/components/metrics/DatePickerForm.tsx`;
  - o calendário continua o do zen. `src/components/ds/Calendar.tsx` passa a ele o idioma, o sentido da escrita e o
    dia de hoje no fuso da preferência; o visual está no fim do `src/app/controls.css` e vale também para os
    calendários das notas e do filtro de propriedade;
  - **E0.6.11 (UMR-165):** esses dois também seguem o idioma do painel, pelo `useCalendarLocale` do `ds/Calendar`
    (regras em `src/lib/calendar-locale.ts`). O das notas recebe pelo `calendarProps` do `DatePicker`; o do filtro, pelo
    próprio `Calendar`. Os limites de data e os dias de fora do mês continuam como eram;
  - a seleção, a validação do Aplicar, o valor gravado e os textos são funções de `src/lib/custom-period.ts`;
  - os dias futuros ficam apagados, mas ainda podem ser escolhidos: o limite de datas não mudou;
  - em "Apenas um dia", o mês fica no lugar do primeiro dos dois;
  - na retenção, trocar o mês ou o ano usa `changeMonth` (`src/lib/period.ts`), que cai sempre no mês escolhido.

## L4.3 · Mapa, métricas e online

`l4-3-mapa-metricas-online-{claro,escuro,375-claro,375-escuro}.png`

- **Barra de métricas:** unida, com o cartão de métrica da L2 (nova propriedade Legenda) e o selo de variação da L1.4.
  - "vs. período anterior" só aparece com comparação.
  - O selecionado só existe em Performance.
  - No celular, 2 colunas e sem a legenda.
- **Indicador online:**
  - uma cápsula com borda, ponto `success` e "N online";
  - o anel pulsa devagar e fica parado com redução de movimento;
  - componente novo "Indicador online", com Padrão e Hover.
- **No código (E0.6.4, UMR-156), métricas, "atualizando" e indicador online:**
  - a variação com a legenda é o `MetricChange` (`src/components/metrics/MetricCard.tsx`). O texto vem de
    `getComparisonLabel` (`src/lib/change.ts`): "vs. período anterior" ou "vs. ano anterior";
  - a legenda some pela largura da barra (menos de 479 px, ou seja, até 2 colunas), e não pela da janela;
  - a barra de "atualizando" é a `ProgressBar` de 2 px. O `LoadingPanel` com `isFetching` a mostra no topo do cartão em
    volta (`Panel`, `DataGrid`) ou, fora de um cartão, no da `MetricsBar` de dentro (`RefreshCard`);
  - o dado anterior só fica na tela se for do mesmo site, link ou pixel, da mesma lista e da mesma moeda
    (`keepPreviousOf`, `src/lib/keep-previous.ts`). Busca que falha mostra o erro;
  - exceção: ao trocar a métrica de Performance, o gráfico e as listas mantêm o anterior, como já era;
  - a legenda acompanha os números na tela: com os antigos, vale a comparação antiga (`useMetricsComparison`);
  - o indicador é o `OnlineIndicator` (`src/components/metrics/ActiveUsers.tsx`). O lugar dele no cabeçalho é da E4.1.
- **Mapa:** troca o `react-simple-maps` por um mapa de pontos.
  - Projeção Equal Earth, sem a Antártida, com grade de 5 px.
  - País sem dados fica em `border`; com dados, em accent de 15% a 100% de opacidade.
  - Legenda "Menos / Mais".
  - Sem arrastar e sem zoom, o que foi aprovado pelo dono.
  - **No código (E0.6.9, UMR-161):**
    - o desenho é o `src/components/metrics/DotMap.tsx`; o `WorldMap` busca os dados e mostra o tooltip;
    - os pontos estão em `src/lib/world-map-data.ts`, gerado por `pnpm build:map` a partir de
      `scripts/data/world.geo.json`. Só o `d3-geo` foi preciso, e ele é de desenvolvimento;
    - ilhas e países pequenos ganham um ponto na célula livre mais próxima, então há mais pontos no mar do que no
      quadro;
    - o país com mais visitantes fica em 100%, e os outros seguem a raiz da fatia dele: 15% + 85% × √(visitantes ÷
      maior);
    - no mapa com até 480 px, o país sem dados fica em `border-strong`, como no quadro de 375.
- **Modo Online agora:** troca de visão no cabeçalho do cartão do mapa (Visitantes / Online agora).
  - **Mapa neutro:** cada país com gente online nos últimos 5 minutos ganha o componente novo "Marcador online", no
    centro do país.
  - **Marcador:** success, com halo que pulsa e P, M ou G conforme a contagem (1, de 2 a 4, 5 ou mais).
  - **Painel ao lado** (abaixo no celular):
    - mostra quem está online, agrupado por cidade;
    - o marcador filtra o país;
    - cada visitante (componente "Linha de visitante online": Padrão, Hover e Aberta) mostra a página atual, o
      navegador, o sistema, o aparelho e o tempo desde o último evento;
    - aberto, mostra a linha do tempo dos eventos (componente "Evento na linha do tempo": Visualização e Evento) e o
      botão "Ver sessão", que abre o modal de sessão que já existe.
  - **Página de tempo real:** o mapa já abre nesse modo.
  - **No código (E0.6.10, UMR-162):**
    - quem está online (evento nos últimos 5 minutos), o agrupamento por país e por cidade, o tamanho do marcador e o
      "há 12 s" são funções de `src/lib/online.ts`. O `RealtimeLog` usa a mesma regra (`getActiveSessions`);
    - o mapa é o `OnlineMap` (`src/components/metrics/WorldMap.tsx`): o `DotMap` neutro, com os marcadores em HTML por
      cima (`overlay`), no tamanho de tela. Cada marcador é um botão; o tooltip abre a 22 px do centro e, perto da borda
      direita, do outro lado. No mapa de até 480 px ele desce 12 px, como no quadro de 375;
    - o painel é o `OnlinePanel` (`src/components/metrics/OnlinePanel.tsx`), com a `OnlineVisitorRow` e a `Timeline`.
      A hora some quando o painel tem até 400 px (`@container`), e não pela janela;
    - a rota `/api/realtime/[websiteId]` só devolve `city` e `region` para quem tem acesso próprio ao site; em link de
      site ou de quadro, os dois campos saem;
    - o aparelho segue a tradução que já existe: "Computador", e não o "Desktop" do quadro;
    - ligar nas telas é da E4.3 (UMR-22) e da E4.4 (UMR-23).
- **Tráfego semanal:**
  - grade de 24 × 7 com quadrados de 12 px, raio 4 e vão de 4;
  - 6 níveis, de `border` até o accent (componente "Célula semanal");
  - no celular, a grade ocupa a largura toda do cartão, com os sete dias e vão de 2 (ajuste da L8.1);
  - **No código (E0.6.3, UMR-155):**
    - a grade é a `WeeklyGrid` (`src/components/metrics/WeeklyTraffic.tsx`); o nível, a ordem dos dias e os rótulos são
      de `src/lib/weekly-traffic.ts`;
    - quem manda é a largura do cartão, e não a da janela: até 415 px, as colunas ficam fluidas e o vão cai para 2;
    - a primeira cor é só de quem não teve visita; a partir da primeira, a célula já sobe um nível;
    - a célula sem visita não abre tooltip, como antes.

## Para a implementação (E0.6 e telas)

- **Cores dos gráficos:**
  - `CHART_COLORS` (`src/lib/constants.ts`) passa a usar a paleta `chart-1…12`;
  - as linhas de comparação deixam o `#8601B0` e o rosa;
  - `DistributionBarChart` e `SessionPropertyChart` deixam os rgba fixos.
- **Ícones:** os ícones lucide novos (calendário, marcador e filtro) exigem rodar
  `node cloudflare/stubs/generate-lucide-react.mjs`.
- **Novo mapa:**
  - gerado no build com d3-geo e topojson-client como devDependencies, a partir do world-atlas 110m (ISO3);
  - sai como um `<path>` de pontos por país, com 5 a 12 KB gzip;
  - saem o `react-simple-maps`, o `d3-zoom` e o `d3-selection` (cerca de 33 KB gzip a menos no Worker);
  - o `WorldMap` é usado em `WebsitePanels`, `RealtimePage`, `LinkPanels`, `PixelPanels` e `boardComponentRegistry`.
- **Online agora:** só leitura, sem mudança na coleta.
  - **Cidade:** a sessão já guarda `city` e `region`; `getRealtimeActivity` passa a selecioná-las.
  - **Ativos:** quem está ativo é calculado como no `RealtimeLog` (`ACTIVE_THRESHOLD_MINUTES` = 5).
  - **Marcadores:** a contagem por país vem dos mesmos dados.
  - **Fora da proposta:** posição por cidade no mapa, que exigiria guardar coordenadas na coleta.
- **Redução de movimento:** o Chart.js não confere `prefers-reduced-motion` hoje. Na E0.6, os gráficos e o pulso do
  online passam a respeitá-la.
- **Novos rótulos de i18n:** "Online agora", "Todos os países", "N online agora · N cidades", "Ninguém online agora" e
  "Ver sessão" (conferir se já existe).
