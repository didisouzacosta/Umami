# Himetrica · referência de forma para o redesign do Umami

Decisão do Adriano (2026-12-11, UMR-80): o **Himetrica** é a referência visual do redesign (estrutura, navegação,
cartões, gráficos e densidade). **A cor continua a da E0.2:** accent violeta e os tokens que já estão no
`src/app/theme.css` (vindos do Sentinel, `sentinel-reference.md`). Do Himetrica vem a **forma**, nunca a marca:
nada de nome, logo, ilustrações, textos ou o laranja dele.

## Fontes desta versão

- Captura da visão geral do app DuoTake no painel do Adriano (2026-12-11, tema claro, 1440 px de conteúdo).
- Imagem do painel com dados de demonstração na landing pública (`himetrica.com`, visão geral, tema claro).
- **Lacunas:** sem acesso ao painel logado nesta versão, faltam o tema escuro, o celular, listas, detalhes,
  configurações, modais, menus e toasts. Esses pontos estão marcados como **[a confirmar]** e são decididos nos
  quadros do FigCraft (L1 a L5), com aprovação do Adriano. Medidas são aproximadas a partir das capturas.

Marcações: **[visto]** aparece nas capturas · **[inferido]** dedução a partir delas · **[a confirmar]** precisa
do painel logado ou da decisão nos quadros.

---

## 1. Princípios

1. **Claro e arejado** [visto]: fundo da página quase branco, cartões brancos com borda fina, muito respiro entre
   blocos. Densidade menor que a do Sentinel, maior que a de um site de marketing.
2. **Um destaque por vez** [visto]: a cor de destaque marca só o item ativo, a métrica selecionada e a série
   principal do gráfico. No Umami, esse papel é do violeta (`accent`).
3. **Números grandes, rótulos pequenos** [visto]: valor em destaque, rótulo e comparação em texto pequeno e cinza.
4. **Explicar cada bloco** [visto]: todo cartão tem título e uma linha de subtítulo dizendo o que mostra.
5. **Comparar sempre** [visto]: cada métrica traz a variação contra o período anterior.

## 2. Estrutura da página (desktop)

```
┌──────────────┬───────────────────────────────────────────────────────────┐
│ Sidebar      │ Breadcrumb  (time / site / página)                        │
│ (fixa, clara)│ Título grande · pill ao vivo          [Período ▾] [ação]  │
│              │ ┌───────────────────────────────────────────────────────┐ │
│              │ │ Cartão de métricas (abas opcionais + 4–5 métricas      │ │
│              │ │ com sparkline) + gráfico principal                     │ │
│              │ └───────────────────────────────────────────────────────┘ │
│              │ ┌───────────┐ ┌───────────┐ ┌───────────┐                 │
│              │ │ Cartão    │ │ Cartão    │ │ Cartão    │  grade de 3     │
│              │ └───────────┘ └───────────┘ └───────────┘                 │
└──────────────┴───────────────────────────────────────────────────────────┘
```

- **Sidebar** [visto]: coluna à esquerda, cerca de 240 px, no mesmo fundo da página (sem cartão em volta), com
  rolagem própria e rodapé fixo. Mantém o 240 px do plano.
- **Conteúdo** [visto]: centralizado na área à direita da sidebar, com largura máxima (fica o 1152 px do plano;
  na captura o conteúdo passa de 1200 px em tela larga) e margens laterais generosas.
- **Fundo** [visto]: canvas quase branco com uma textura de pontinhos muito sutil em algumas áreas (topo e item
  ativo da sidebar). No Umami: `canvas` da E0.2; a textura é opcional e decidida na L5 **[a confirmar]**.

## 3. Sidebar

De cima para baixo [visto]:

1. **Marca** à esquerda e botão de recolher a sidebar à direita (ícone de painel lateral). No Umami: logo do
   Umami e o botão de recolher que já existe.
2. **Seletor de contexto**: cartão com avatar quadrado arredondado, nome em negrito, linha secundária cinza
   (tipo ou domínio) e chevrons verticais à direita. Abre a troca de contexto. No Umami: **seletor de site**
   (nome e domínio), hoje na barra superior ("Demo SaaS ▾"). A troca de **time**, hoje também na barra
   superior, vai para o menu do usuário ou para o mesmo seletor **[a confirmar na L5]**.
3. **Busca** com ícone de lupa, placeholder e atalho `⌘K` num selo à direita. O Umami não tem busca global:
   **não entra** sem pedido (regra "função intocada"). O espaço pode receber o seletor de site.
4. **Itens principais**: ícone de 16 px + rótulo; o ativo tem fundo branco (cartão) e ícone na cor de destaque.
   Hover com fundo sutil.
5. **Grupos**: rótulo do grupo como item com chevron `>` à direita (fechado) ou `v` (aberto); os filhos aparecem
   indentados. No Umami: os grupos atuais da navegação do site (Tráfego, Comportamento, Audiência,
   Crescimento) viram grupos recolhíveis, com os mesmos itens e rotas.
6. **Rodapé**: links de configuração e plano; cartão do usuário (avatar redondo, nome, e-mail cortado com
   reticências, ação de ícone e chevrons), que abre o menu do usuário; botões Docs e Support lado a lado.
   No Umami: o menu do usuário atual (configurações, idioma, tema, admin, sair). Docs e Suporte só existem no
   modo cloud e continuam assim.

Tamanhos aproximados [inferido]: item com 36 px de altura, raio de 8 px, 12 px de padding horizontal, 4 px entre
itens, 16–20 px entre seções. Texto de 13 px da E0.2.

## 4. Cabeçalho da página

- **Breadcrumb** [visto]: `contexto / site / página`, com mini avatar antes dos dois primeiros níveis, separador
  `/` cinza e a página atual em texto normal (não link). No Umami: time (ou pessoal) / site / seção.
- **Título** [visto]: grande (cerca de 24 px, semibold) à esquerda.
- **Pill ao vivo** [visto]: ao lado do título, cápsula com borda fina contendo texto ("14 in the app now" ou
  "Nobody online"), ícone de informação e um mini gráfico de barras. No Umami: o "N online" atual vira essa
  cápsula; o mini gráfico só entra se houver dado equivalente sem query nova **[a confirmar]**.
- **Ações à direita** [visto]: seletor de período (ícone de calendário, rótulo em negrito, fuso em cinza
  pequeno, chevron) e um botão de ícone ou secundário ("Customize"). No Umami: o seletor de período atual (com
  as setas anterior/próximo) e o botão "Editar" do site.
- O filtro do Umami ("Filtro") fica na mesma linha das ações ou logo abaixo do cabeçalho **[a confirmar na L5]**.

## 5. Cartão de métricas com gráfico

O bloco central da visão geral [visto]:

- Um cartão grande com, no topo, **abas** (ícone + rótulo; a ativa sublinhada na cor de destaque). No Umami só
  entram abas para conteúdo que já existe; a visão geral provavelmente fica **sem abas** **[a confirmar na L8]**.
- **Faixa de métricas** dividida por linhas verticais finas (4 a 5 colunas). Cada métrica:
  - rótulo pequeno cinza ("Visitors");
  - valor grande (cerca de 28 px, semibold) com complemento pequeno ao lado ("14,184 new");
  - **selo de variação**: pílula com fundo tingido (verde ou vermelho claro), seta e porcentagem, seguida de
    "vs. previous period" em cinza; neutro em cinza quando 0;
  - **sparkline** de área encostada na base da célula, com ponto final marcado.
- **Métrica selecionada**: a célula ganha fundo em gradiente suave da cor de destaque e o sparkline nessa cor;
  as outras ficam com sparkline cinza. No Umami a seleção só aparece se a tela já tiver a escolha de métrica
  **[a confirmar na L8]**; senão, todas ficam neutras.
- **Gráfico principal** logo abaixo, no mesmo cartão: legenda com bolinhas à esquerda; à direita, segmented
  (Hour, Day, Week, Month) e botão de ícone; eixos com texto pequeno cinza, grade horizontal tracejada e
  clara, eixo direito opcional para uma segunda unidade.
- **Séries** [visto]: área com gradiente da cor principal, linhas para séries secundárias, barras para
  valores. No Umami os gráficos continuam no **Chart.js com barras** (decisão da E0.2); entram do Himetrica a
  legenda, a grade, os eixos e o tooltip. Linha ou área só onde o Umami já usa.

## 6. Cartões da grade

[visto] Três colunas em desktop, mesma altura por linha:

- Título em negrito (cerca de 15 px) e subtítulo cinza de uma linha embaixo.
- Botão de ícone quadrado (borda fina) no canto superior direito.
- Segmented dentro do cartão para alternar a visão (Live/In period, Chart/List, Frequency/Lifecycle).
- Número grande com legenda pequena quando o cartão resume um total ("35" e "vs. previous").
- Barras horizontais empilhadas e listas com ícone, título, subtítulo e valor à direita.
- No Umami: os painéis atuais (páginas, origens, países, navegadores…) viram esses cartões, com o mesmo
  conteúdo e as mesmas abas internas que já têm.

## 7. Controles

[visto] em tamanho pequeno, todos com raio de 8 px e borda fina:

- **Segmented**: trilho cinza claro, opção ativa em cartão branco com sombra leve e texto escuro; inativas em
  cinza. Substitui o `FilterButtons`.
- **Botão secundário**: fundo branco, borda, ícone + rótulo, 32–36 px de altura.
- **Botão de ícone**: quadrado com borda e ícone de 16 px.
- **Selo de atalho**: texto pequeno em caixa com borda (`⌘K`).
- **Botão primário**: não aparece nas capturas; segue a E0.2 (violeta cheio) **[a confirmar na L1]**.

## 8. Tipografia e medidas

Fica a escala da E0.2 (Inter, texto padrão de 13 px, JetBrains Mono para valores técnicos). Pesos e tamanhos
observados [inferido]: título da página 24 px semibold; valor de métrica 28 px semibold; título de cartão
15 px semibold; texto e itens 13–14 px regular; rótulos, eixos e comparação 12 px em `fg-muted`. Raios: 12 px
nos cartões, 8 px em controles e itens. Sombra quase nula nos cartões (só borda); sombra leve em menus e na
opção ativa do segmented.

## 9. O que não entra

- A marca, o logo, as cores (laranja) e as ilustrações do Himetrica.
- Funções que o Umami não tem: busca global, "Ask Metry", plano e cobrança, receita onde não existe, menções,
  notificações. A regra "função intocada" vale.
- Gráficos que exijam outra biblioteca.

## 10. Lacunas para fechar nos quadros

| Ponto | Onde se decide |
| --- | --- |
| Tema escuro inteiro (superfícies, sidebar, gráficos) | L1 a L5, com os tokens escuros da E0.2 |
| Celular (gaveta da sidebar, cabeçalho, grade em uma coluna) | L5 |
| Listas e tabelas (sites, sessões, eventos, usuários) | L2 |
| Modais, confirmações, menus, toasts | L3 |
| Formulários e configurações | L1 e L11 |
| Troca de time e seletor de site | L5 |
| Textura de pontinhos no fundo | L5 |

Se o Adriano entrar no painel do Himetrica no navegador do app, estas lacunas podem ser estudadas no produto
real antes de cada quadro.
