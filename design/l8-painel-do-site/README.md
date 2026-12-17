# L8 · Painel do site (FigCraft)

Os quadros da L8 (UMR-88) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 60000 (claro) e
x 80000 (escuro), y 26000 em diante:

- **L8.1 · Visão geral** (UMR-119): com dados, com filtros, online agora, carregando e vazio;
- **L8.2 · Notas e visão expandida** (UMR-120);
- **L8.3 · Tempo real e comparação** (UMR-121);
- **L8.4 · Eventos** (UMR-122);
- **L8.5 · Sessões e perfil da sessão** (UMR-123).

Cada estado existe em 1440, 768 e 375, claro e escuro. Os PNGs (escala 2) se chamam
`l8-{1…5}-{estado}-{1440,768,375}-{claro,escuro}.png`. As decisões do grooming estão na UMR-88.

Rotas, API, queries e estado na URL ficam iguais. Os quadros usam só sites, caminhos, cidades e IDs de exemplo. As
únicas mudanças de função estão na seção abaixo.

## Mudanças de função aprovadas

1. **Nota de dia inteiro no gráfico por hora:** aparece no início do dia. Hoje some (`WebsiteChart.tsx`).
2. **"Limpar tudo"** remove só os filtros, e "Excluir rejeição" ganha um chip próprio.
3. **Linha da sessão:** a linha inteira (ou o cartão) abre o perfil, e não só o avatar.
4. **Ações sem permissão:** "Editar" e "Adicionar nota" somem para quem não pode usar.
   - **No código (E4.1.1, UMR-201):** o cabeçalho do painel (ícone, "N online", nome, domínio e lápis) foi comparado com a
     faixa da identidade da `l8-3-tempo-real-dados`, com 98% a 99,5%.
     - O "Editar" segue `canEditWebsite`: aparece para o admin, para o dono do site pessoal e para o membro da equipe que
       não é só leitura. Nunca aparece no share.
     - A suíte `painel` do `scripts/visual-compare.mjs` captura o cabeçalho pelo share do Tempo real, porque a rota
       `/websites/{id}` precisa do banco no servidor.
     - Em 768, o cabeçalho começa em y 80 na tela e em y 88 no quadro. Os 8 px vêm do shell.

## Regras de todas as telas

- Conteúdo de até 1152 px em 12 colunas; 24 px entre os cartões (16 em 375).
- **Cabeçalho em 768** (refeito na L11): o período fica na linha do filtro, à direita, e nunca ao lado do nome do site.
- **Nada cortado em 375:** controles na largura toda, textos que quebram, listas em cartões. Quando as abas não cabem
  com o nome inteiro, usam um nome curto ("Atividades", "Entrada", "Saída", "Sistemas") e o nome completo fica no
  cabeçalho da coluna. Quando nem assim cabem, viram um Select.
- **Variação** só nas 5 métricas da visão geral e da comparação e nas 4 de eventos. Tempo real, sessões e perfil não têm
  variação, porque a API não devolve.
- **Carregando** usa skeleton no lugar dos pontos. **Vazio** usa "Nenhum dado disponível".

## Visão geral (L8.1)

- **Ordem:** cartão com as 5 métricas e o gráfico; Páginas e Fontes (6 + 6); Mapa e Localização (8 + 4); Ambiente e
  Tráfego semanal (6 + 6).
- No modo "Online agora", a lista de quem está online ocupa o lugar da Localização.
- As métricas não têm minigráfico.

## Notas (L8.2)

- **No gráfico:** o marcador mostra quantas notas agrupa. O tooltip lista até 3 e tem "Visualizar".
- **Lista:** modal de 640 px com "Período atual" e "Todas as notas". Clicar na data muda o período, como hoje.
- **Formulário:** data e texto de até 500 caracteres, com contador.
- Em 375, a lista ocupa a tela inteira; o formulário e a confirmação são painéis inferiores.

## Visão expandida (L8.2)

- Modal de até 1320 px com o menu de 240 px à esquerda. Em 768 e 375, o menu vira um Select com o grupo e a dimensão
  ("Páginas · Caminho"). Em 375, ocupa a tela inteira e cada linha é um cartão.
- Taxa de rejeição e Tempo médio de visita só aparecem nas dimensões de sessão, como hoje.

## Tempo real (L8.3)

- 4 métricas e o gráfico por minuto no mesmo cartão, com o título "Últimos 30 minutos".
- Registro de atividades à esquerda; Páginas e Referências à direita; Países (8) e Visitantes por país (4) embaixo.
- O filtro do registro é segmentado em 768 ou mais e vira Select em 375.
- A contagem de visitantes é tratada à parte, na UMI-38.

## Comparação (L8.3)

- "Comparar com" fica na linha dos filtros. "Comparar por" escolhe a dimensão das tabelas.
- As tabelas têm cabeçalho de coluna e o período escrito. A variação aparece só no período atual.
- Em 375, um controle "Atual / Anterior" troca a tabela, em vez de empilhar as duas.

## Eventos (L8.4)

- **Gráfico:** a legenda mostra os 8 primeiros eventos e "+N". A lista abaixo mostra todos, até 50.
- **Registro de atividades:** tabela em 768 ou mais e cartões em 375. O ícone `{ }` abre os dados do evento num popover
  (painel inferior em 375).
- **Propriedades:** começa em "Escolha um evento para ver as propriedades". O resultado depende do tipo:
  - texto, booleano e lista: barras empilhadas, rosca com a lista e a tabela dos eventos;
  - número: Total, Média, Mediana, Máximo e Mínimo, e as barras com a troca **Total / Média**. Hoje as duas séries
    dividem o mesmo eixo, e a média some perto do total. Os dados são os mesmos;
  - data: dia mais comum, data mais comum, primeira e última data, barras por dia e rosca por dia da semana.

## Sessões (L8.5)

- **Registro de atividades:** tabela em 1440. Em 768 a lista abre em cartões, em duas colunas, para caber com todos os
  campos, e a troca de visão continua disponível. Em 375, só cartões.
- **Propriedades:** "Atividade por propriedade" empilha visitantes, visitas, visualizações e eventos de até 10 valores.
  - **No código (E0.6.11, UMR-165):** em 375, o nome comprido da propriedade, no cabeçalho da tabela de valores, ganha
    reticências, com o nome inteiro no título. A regra vale para qualquer nome de coluna com `Text truncate`.

## Perfil da sessão (L8.5)

- **1440:** modal de 1152 px em duas colunas. À esquerda (368 px), avatar, ID copiável, métricas e dados da sessão. À
  direita, as abas. Cada coluna rola sozinha.
- **768:** uma coluna, com os dados em 4 colunas e as abas embaixo. **375:** tela inteira, com rolagem.
- **Registro de atividades:** por dia, com um ponto da cor de cada visita.
- **Página própria** (`/sessions/[sessionId]`): o mesmo conteúdo em cartões, sem "Excluir" nem "Fechar", como hoje.
- "Sessões vinculadas" só aparece com mais de uma.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Eventos | "Tipos de eventos" | "Eventos" |
| Páginas de entrada e de saída | "Entry URL", "Exit URL" | "Página de entrada", "Página de saída" |
| Sessão | "Última visualização" | "Última atividade" |
| Sessão | "Linked sessions", "linked IDs" (fixos) | "Sessões vinculadas", "IDs vinculados" |
| Notas | "Todos Notas" (montado em partes) | "Todas as notas", "Período atual" |
| Comparação | "VS" (fixo) | "Comparar com", "Comparar por" |
| Propriedade numérica | "Median" (fixo) | "Mediana" |
| Propriedade de data | "Top weekday", "Top date", "Earliest date", "Latest date" (fixos) | "Dia mais comum", "Data mais comum", "Primeira data", "Última data" |
| Excluir nota | "Tem certeza de que deseja excluir Nota?" | "Excluir a nota?" e a consequência |
| Excluir sessão | "Tem certeza de que deseja excluir Sessão?" | "Excluir a sessão?" e "Visualizações e eventos desta sessão são apagados. Isso não pode ser desfeito." |
| Propriedades sem escolha | nada | "Escolha um evento para ver as propriedades", "Escolha uma propriedade para ver os valores" |
