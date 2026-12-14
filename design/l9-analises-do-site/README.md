# L9 · Análises do site (FigCraft)

Os quadros da L9 (UMR-89) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 60000 (claro) e
x 80000 (escuro), y 72000 em diante:

- **L9.1 · Metas e funis** (UMR-124);
- **L9.2 · Detalhamento, jornadas e retenção** (UMR-125);
- **L9.3 · UTM, receita e atribuição** (UMR-126);
- **L9.4 · Desempenho e erros** (UMR-127);
- **L9.5 · Replays, player e mapas de calor** (UMR-128);
- **L9.6 · Segmentos e coortes** (UMR-129).

Os PNGs (escala 2) se chamam `l9-{1…6}-{estado}-{1440,768,375}-{claro,escuro}.png`. Cada estado existe nos três
tamanhos, com exceção de: visões expandidas e "Nenhuma página" (só 1440), "Filtros dos erros" (só 375), "Ocorrência" e
"Escolher página" (768 e 375). As decisões do grooming estão na UMR-89.

Rotas, API, queries e estado na URL ficam iguais. Os quadros usam só sites, caminhos, erros e IDs de exemplo, e a página
dentro do replay e do mapa de calor é um desenho, nunca uma captura real.

## Mudanças de função aprovadas

1. **Cartão do funil:** a barra e o percentual de cada etapa são sobre a primeira etapa. A perda entre etapas continua
   escrita. Hoje a barra e o número usam bases diferentes.
2. **Ações sem permissão:** criar, editar e excluir metas, funis, segmentos e coortes, e salvar replay, somem para quem
   não pode usar.
3. **Desempenho sem medição:** "Sem dados", sem selo. Hoje aparece 0 com "Bom". As tabelas usam a mesma unidade dos
   cartões (segundos ou milissegundos).

## Regras de todas as telas

- **Nada cortado em 375** e nenhuma rolagem para o lado. Detalhamento vira cartões, retenção vira um bloco por dia e
  jornadas mostra uma etapa por vez.
- **Altura:** detalhamento e retenção seguem o conteúdo. Jornadas e mapas de calor usam a altura da janela e rolam por
  dentro. O botão de tela cheia continua.
- **Dica do gráfico** só no hover, por isso só aparece nos quadros de 1440.
- **Variação** só nos 5 cartões de Receita, porque só ali a API devolve o período anterior.
- **Vazios que orientam:** metas, funis, segmentos e coortes têm o botão de criar. Replays, mapas, desempenho e erros dizem
  o que falta ligar e levam às configurações do site. O botão só aparece para quem pode usá-lo.
- **Carregando** usa skeleton.

## Metas e funis (L9.1)

- Metas em duas colunas em 1440 e 768 e em uma em 375. Um funil por linha. Editar e excluir ficam no menu de reticências.
- **Formulário da meta:** nome, ação (página ou evento) e valor. O `*` vale por qualquer trecho.
- **Formulário do funil:** de 2 a 8 etapas, cada uma com o próprio filtro por propriedade quando é evento.
- **Meta expandida (1440):** taxa, visitantes, conclusões e tempo mediano, com a conversão no tempo ou por dimensão.
- **Funil expandido (1440):** taxa, visitantes, maior abandono e tempo mediano, desde a primeira etapa ou desde a anterior.

## Detalhamento, jornadas e retenção (L9.2)

- **Detalhamento:** tabela em 1440, cartões em duas colunas em 768 e em uma em 375. Em "Escolher campos", "Aplicar" fica
  desabilitado sem nenhum campo.
- **Jornadas:** as colunas mostram a etapa, e clicar num item destaca os caminhos que passam por ele. Em 375, "Toque em um
  item para ver o próximo passo."
- **Retenção:** a cor da célula acompanha o percentual, que também está escrito. Em 375, cada dia de entrada tem os 10
  percentuais em duas linhas.

## UTM, receita e atribuição (L9.3)

- **UTM:** rosca com os 8 maiores e "Outros", e a lista completa ao lado. Sem nenhum parâmetro no período, uma mensagem só.
- **Receita:** 5 cartões, gráfico por período ou acumulado, Origem e Localização.
- **Atribuição:** sem etapa escolhida, "Escolha a etapa de conversão".

## Desempenho e erros (L9.4)

- **Desempenho:** os 5 cartões são os botões que trocam a métrica do gráfico e das tabelas (5 em 1440, 3 + 2 em 768,
  1 + 2 + 2 em 375). As tabelas não têm nota, porque a API não devolve.
- **Erros:** cartão com os 3 números e as barras por dia, depois a lista com 5 filtros e busca. Em 375, os filtros abrem
  num painel inferior.
- **Detalhe do erro:** ocorrências e detalhes lado a lado em 1440. Em 768 a ocorrência abre num modal e em 375 ocupa a
  tela inteira. O cartão "Problemas" sai, porque ali é sempre 1.
- Sem excluir e sem ação em massa: não existem na API.

## Replays e player (L9.5)

- **Lista:** tabela em 1440, cartões em 768 (duas colunas) e em 375. "Duração mínima: 5 s" abre o modal com o valor.
- **Player:** modal de até 1320 px, com os dados da sessão ao lado em 1440 e embaixo em 768. Em 375, tela inteira.
- **Gravado em pé:** modal de 900 px, com a tela do celular centralizada.
- **Controles:** a linha do tempo mostra os eventos (pontos) e os trechos parados (cinza). São os controles do
  `rrweb-player`: na implementação, o ajuste é por CSS, e o texto "skip inactive" é traduzido por cima.
- **Página própria** (`/replays/{id}`): o mesmo conteúdo num cartão, sem "Fechar".

## Mapas de calor (L9.5)

- **1440:** lista de páginas à esquerda (320 px) e mapa à direita. **768 e 375:** um botão mostra a página escolhida e
  abre a lista.
- O resumo e os rótulos das faixas aparecem também no celular. **No toque**, tocar num ponto mostra o número de cliques.
- O mapa fica sempre sobre a página do site no tema claro, mesmo com o painel no escuro. As cores são as dos tokens
  `chart-4` e `error`.

## Segmentos e coortes (L9.6)

- Sem período e sem filtro, como hoje: busca, botão de criar e a lista.
- **Formulário:** o mesmo editor do modal de filtros (L4). No segmento, os filtros ficam em duas abas, **Campos** e **Dados
  da sessão**. Na coorte, a lista de campos não tem Caminho nem Evento, porque a ação obrigatória já cobre os dois.
- Em 375, "Adicionar filtro" substitui a coluna de campos.

## Componentes

- **Ícones novos:** reticências (lucide `MoreHorizontal`, já usado no código) e pausar (desenhado para o player, que traz o
  próprio ícone: não entra no stub do lucide).
- **Aba:** sem fundo próprio. Antes aparecia como uma mancha nos modais do tema escuro. Vale para todas as telas; os PNGs
  da L3 à L8 não foram refeitos por isso.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Menu, abas e player | "Reproduções", "Reprodução" | "Replays", "Replay", "Salvos" |
| Coortes | "Cohorte" | "Coorte" |
| UTM | "Fonte", "Médio", "UTM Campanha" etc. | "Origem", "Mídia", "Campanha", "Conteúdo", "Termo" |
| Receita | siglas e nomes do i18n atual (`aov`, `arpu`) e "Cumulativo" | "Ticket médio", "Receita por sessão", "Acumulado", "Receita ao longo do tempo" |
| Botões de criar | montados em partes | "Adicionar meta", "Adicionar funil", "Adicionar segmento", "Adicionar coorte" |
| Funil | nada | "Tempo para concluir (minutos)", "Ordem estrita", "Cada etapa precisa ser a ação seguinte do visitante, sem nada no meio.", "Etapas (de 2 a 8)", "Filtrar por propriedade", "Adicionar etapa" |
| Detalhamento | nada | "Campos: 2", "Escolha ao menos um campo" |
| Jornadas | "Views" (fixo) | "Visitas", "Caminhos mais comuns", "As 100 sequências com mais visitas.", "Toque em um item para ver o próximo passo.", "% seguiram para cá" |
| Retenção | nada | "Quanto dos visitantes de cada dia voltou nos dias seguintes.", "Entrada" |
| UTM, receita e atribuição sem dados | "Nenhum dado disponível" | "Nenhum parâmetro UTM neste período", "Nenhuma venda neste período", "Nenhuma conversão neste período", "Escolha a etapa de conversão" |
| Desempenho | "75th Percentile" e nomes em inglês (fixos) | "p75 · 75% das visitas", "Maior conteúdo visível", "Resposta à interação", "Mudança de layout", "Primeiro conteúdo visível", "Primeiro byte", "Amostra: N medições", "Sem dados" |
| Desempenho sem medição | "Nenhum dado disponível" | "Ainda não há medições" e `data-performance="true"` |
| Erros | "Ocorrências diárias de erros" | "Ocorrências por dia", "Pesquisar ocorrências", "Nenhum erro com esses filtros", "Limpar filtros" |
| Duração mínima | "Reprodução Filtro (5s+)" | "Duração mínima: 5 s", "Mostra só os replays com essa duração ou mais. Use 0 para ver todos.", "Voltar para 5 segundos" |
| Player | "skip inactive", "Replay unavailable." (fixos) | "Pular trechos parados", "Este replay não está disponível." |
| Replays e mapas desligados | nada | "A gravação está desligada", "Os mapas de calor estão desligados" e o caminho para ligar |
| Mapas de calor | "Clicks", "Scroll", "Pages", "Selected page", "Screen width", "N positions - N clicks" (fixos) | "Cliques", "Rolagem", "Páginas", "Largura da tela", "N posições · N cliques" |
| Faixas de rolagem | "10% depth - 97% reached" (fixo) | "10% da página · 97% chegaram" |
| Mapas sem dados | "No matching pages", "Choose a page…" e "No click data…" (fixos) | "Nenhuma página encontrada", "Escolha uma página", "Nenhum clique nesta página no período." |
| Segmentos, coortes, metas e funis vazios | "Nenhum dado disponível" | "Crie seu primeiro segmento" (e os equivalentes) com uma frase que explica |
| Excluir | "Tem certeza de que deseja excluir…?" | "Excluir o segmento?" e a consequência |
