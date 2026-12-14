# Plano do redesign do painel

> Kaneo: projeto **Umami · Redesign do painel** (`UMR`). Mapa das telas: [`screen-map.md`](screen-map.md). Referência visual: o **Himetrica** ([`himetrica-reference.md`](himetrica-reference.md), desde 2026-12-11, UMR-80). Os tokens da E0.2 continuam os do Sentinel ([`sentinel-reference.md`](sentinel-reference.md)), com o accent violeta. Design system (criado na etapa 0): [`design-system.md`](design-system.md). Ciclo de cada tarefa: [`../development-workflow.md`](../development-workflow.md).

## 1. Objetivo

Repaginar **todas** as telas do painel com a forma do Himetrica (estrutura, navegação, cartões e gráficos) e as cores da E0.2 (accent violeta). Isso inclui conteúdo centralizado com largura máxima, sidebar com seções, submenus claros, modais e confirmações padronizados, toasts, estados de carregando, vazio e erro, e uso confortável no celular. **Nenhuma funcionalidade muda.**

## 2. Regras do redesign

1. **Função intocada.** Nada muda em rotas, APIs, queries, permissões, regras de negócio ou textos de produto (salvo ajuste de copy aprovado). O critério de aceite de toda tela é **fazer exatamente o que faz hoje**.
2. **Todo o layout primeiro, depois o código** (decisão do Adriano, 2026-12-11). O redesign inteiro é desenhado no FigCraft antes de qualquer implementação: componentes do design system, shell e todas as telas, com os estados e modais. Só com o layout completo aprovado começa a fase de código. Os tokens da E0.2, já no código, são a exceção.
3. **Layout aprovado antes do código.** Cada quadro do FigCraft (375, 768 e 1440 px, claro e escuro, com os estados e modais) é aprovado pelo Adriano assim que fica pronto.
4. **Na implementação, uma tela por vez, de ponta a ponta.** Testes, implementação, revisão, aprovação, commit, contra o quadro já aprovado. **O código visual antigo daquela tela sai no mesmo commit.**
5. **Tokens, não valores soltos.** Cores, espaçamentos, raios, sombras e tipografia saem dos tokens. Um teste de padrões (como o do Sentinel) falha se uma tela usar hex, `style` com cor ou medida solta, `confirm()` ou `alert()`. Ele tem uma lista de exceções que **só pode encolher** e termina vazia.
6. **Conflito mínimo com o upstream.** O tema fica nos tokens `--zen-*` em um único arquivo de tema. Os componentes de layout novos ficam em uma pasta própria (`src/components/ds/`). As telas são trocadas inteiras, nunca remendadas linha a linha.
7. **FigCraft, sempre.** O design system (variáveis, estilos e componentes) e todo layout são feitos no FigCraft, pelo MCP local `figcraft-app`. Nada vai para o Figma. Sem o FigCraft na sessão, a tarefa para e o dono é avisado; não há caminho alternativo.
8. **i18n preservado.** Todo texto visível continua vindo dos arquivos de idioma (`useMessages`). Nada de texto fixo no componente.

## 3. Estratégia técnica

| Tema | Decisão | Por quê |
|---|---|---|
| Base de componentes | Manter o `@umami/react-zen` **0.255** e aplicar a identidade do Sentinel pelos tokens `--zen-*` (e pelas variáveis do Tailwind que o CSS do zen lê) | É a menor mudança possível. A base nova do upstream (zen 1.0, Tailwind 4, Recharts) foi avaliada na UMR-70 e não passou nos critérios (servidor do Worker +16,2%, 70 conflitos); decidido na UMR-71 (ver `design-system.md`) |
| Tema | Tokens semânticos do Sentinel (canvas, surface, raised, subtle, border, fg, accent violeta, status), claro e escuro, mapeados nos `--zen-*`, num arquivo nosso (`src/app/theme.css`); o que o zen não tem vira token `--ds-*` | A mesma linha visual sem copiar o código Vue do Sentinel, com conflito mínimo |
| Componentes próprios | `src/components/ds/`: AppShell, Sidebar, TopBar, PageHeader, PageContainer, SectionNav, Card, Stat, EmptyState, Alert, ConfirmDialog, Toaster, Skeleton | Onde o react-zen não cobre o padrão do Sentinel. Os nomes batem com os componentes do FigCraft |
| Largura do conteúdo | `max-width` de 1152 px centralizado; telas de formulário com 768 px; padding de 16 px no celular e 24 px a partir de 640 px | É a regra do Sentinel, que o Adriano quer manter |
| Navegação | Sidebar fixa de 240 px a partir de 1024 px; abaixo disso, gaveta de 288 px. Seções da sidebar por contexto (site, configurações, admin) | Grupos recolhíveis e seletor de site na sidebar, como no Himetrica (`himetrica-reference.md`, seção 3) |
| Fontes | Inter (já usada) e JetBrains Mono para ids, códigos e scripts, as duas pelo `next/font` (servidas pelo app, sem dependência nova); texto padrão da interface em 13 px (escala do Sentinel) | É a mesma tipografia do Sentinel |
| Ícones | `lucide-react` (já usado). Ícone novo → rodar `node cloudflare/stubs/generate-lucide-react.mjs` | O Worker só embarca os ícones listados no stub |
| Gráficos | Manter o Chart.js e mudar só as cores (lidas dos tokens no navegador), a grade e o tooltip | Os gráficos são função (dados), não visual; o Chart.js fica fora do Worker (stub no servidor) |
| Design system e layout | FigCraft (app local, MCP `figcraft-app`): arquivo **"Umami · Redesign do painel"** (`.figcraft`), com as páginas Fundação, Componentes, Telas, Interações e Celular; onde o arquivo mora é decidido na E0.1 | Ferramenta local e aberta, operada pelo agente via MCP; o processo é o mesmo do Sentinel, só a ferramenta muda |

## 4. Etapas

Cada etapa vira uma ou mais tarefas no Kaneo, e cada tarefa segue o ciclo da rotina de desenvolvimento.

**Duas fases.** Primeiro a **fase de layout** (tarefas `L*` no Kaneo): o desenho de todas as etapas abaixo no FigCraft, na mesma ordem, sem código. Depois a **fase de código**: as tarefas `E*` implementam cada etapa contra os quadros aprovados. A tabela abaixo vale para as duas fases.

| # | Etapa | Entrega |
|---|---|---|
| 0 | **Design system** | Diagnóstico do visual atual; tokens claro e escuro mapeados nos `--zen-*`; tipografia, espaçamento, raios, sombras e movimento; componentes no FigCraft e no código (botões, inputs, selects, checkbox e switch, badges, cards, tabelas, abas, menus, modais, confirmação, toasts, alertas, empty state, skeleton, paginação, filtros, seletor de datas, gráficos); regras de layout (largura máxima, grid, breakpoints); galeria de componentes; teste de padrões |
| 1 | **Estrutura do app** | AppShell (sidebar, top bar, breadcrumb, gaveta no celular), PageHeader, PageContainer, menu do usuário (tema, idioma, sair) |
| 2 | **Autenticação** | Login, 2FA, logout, SSO (ver o mapa). No desktop, tela dividida com o **painel animado** (ondas e bolinhas em CSS), especificado em [`design/l6-autenticacao/README.md`](../../design/l6-autenticacao/README.md#animação-do-painel-aprovada-em-2026-12-12). **O login é a primeira tela de ponta a ponta**: implementa e arranca o código velho do login |
| 3 | **Entrada e sites** | Lista de sites (vazio e com dados), criar e editar site, código de rastreamento. O modal "Adicionar site" passa a mostrar o código depois de salvar (mudança de função aprovada na L7). Layout em [`design/l7-sites/`](../../design/l7-sites/README.md) |
| 4 | **Painel do site** | Visão geral (métricas, gráfico, tabelas), notas, visão expandida, filtros, período, comparação, tempo real, eventos e sessões. Layout e quatro mudanças de função aprovadas em [`design/l8-painel-do-site/`](../../design/l8-painel-do-site/README.md#mudanças-de-função-aprovadas) |
| 5 | **Análises do site** | Mapa de calor, relatórios (funil, jornada, retenção, UTM, metas, atribuição, receita, desempenho, breakdown, etc.), conforme o mapa. O replay sai do produto (UMI-43). Layout e mudanças de função aprovadas em [`design/l9-analises-do-site/`](../../design/l9-analises-do-site/README.md#mudanças-de-função-aprovadas) |
| 6 | **Links, pixels e quadros** | Links e pixels (lista, análise, configurações), quadros (*boards*: lista, visualização, editor) e painel pessoal. Layout e mudanças de função aprovadas em [`design/l10-links-pixels-quadros/`](../../design/l10-links-pixels-quadros/README.md#mudanças-de-função-aprovadas) |
| 7 | **Configurações** | Perfil, preferências, sites, equipes, usuários e admin. Inclui o grupo Conexões (Chaves de API, MCP, SDKs e API): o layout é a L12 e as páginas novas são implementadas na UMI-30. Layout e mudanças de função aprovadas em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md#mudanças-de-função-aprovadas) |
| 8 | **Compartilhamento e público** | Páginas compartilhadas, a do link que não existe mais e a de erro (404). Layout em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md#páginas-compartilhadas-l114) |
| 9 | **Limpeza** | Remove os restos do visual antigo, zera a lista de exceções do teste de padrões, roda o axe (WCAG 2.2 AA) em claro e escuro e confere 375, 768 e 1440 |

A ordem exata e as tarefas de cada etapa estão no [`screen-map.md`](screen-map.md).

## 5. Ciclo de cada tela (resumo)

**Fase de layout:** análise da tela atual (o que faz, como chega, permissões, estados) → quadros no FigCraft → aprovação do Adriano, quadro a quadro.

**Fase de código:** tarefa no Kaneo com critérios de aceite e o quadro aprovado → teste que trava o comportamento atual (vermelho/verde) → implementação com o design system → remoção do código visual antigo → `pnpm test`, `pnpm lint` e `pnpm build` → capturas em 375 e 1440, claro e escuro → `/code-review` → `/security-review` → aprovação do Adriano → commit → tarefa em `done`.

## 6. Riscos

| Risco | Mitigação |
|---|---|
| O upstream lança o redesign dele (branch `redesign`, ativa) e gera conflito em todas as telas | Tema isolado em um arquivo, componentes próprios em `src/components/ds/` e telas trocadas inteiras. Antes de cada etapa, olhar o que o upstream mudou nas mesmas telas. Rebase frequente e pequeno. Avaliado na UMR-70 (ainda fora da `master` do upstream); quando entrar na `master`, uma tarefa do UMI reavalia a base |
| Mudar comportamento sem perceber | Teste que trava o comportamento atual antes de mexer, e comparação visual do fluxo crítico (login, painel do site) |
| O bundle do Worker cresce (limite de CPU no arranque) | Sem bibliotecas novas pesadas; ícones pelo stub; medir o tamanho do bundle no build de cada etapa |
| O react-zen não aceita algum padrão do Sentinel | Componente próprio em `src/components/ds/`, nunca um fork do react-zen |
| Texto sem tradução | Toda string nova passa pelo `useMessages` e pelo `pnpm check:messages` |
| Acessibilidade regride | Foco visível, teclado e contraste AA conferidos em cada tela; axe na etapa 9 |

## 7. Pronto quando

Todas as tarefas do `UMR` em `done`; nenhuma tela com o visual antigo; teste de padrões sem exceções; testes, lint e build passando; e o painel no ar, conferido pelo Adriano em 375, 768 e 1440 px, claro e escuro.
