# Design system do Umami

> **Status: a definir na etapa E0** (tarefas `E0.1` a `E0.7` no Kaneo). Este arquivo vira a fonte única do design system quando a E0 for aprovada. Até lá, nenhuma tela é redesenhada.

## Ponto de partida

- **Referência visual:** o painel do Sentinel, descrito em [`sentinel-reference.md`](sentinel-reference.md) (tokens, layout, componentes, padrões e processo). A linha visual é a mesma; o código não é compartilhado (o Sentinel é Vue + Tailwind; o Umami é React + `@umami/react-zen`).
- **Onde o tema mora:** os tokens `--zen-*` do react-zen, sobrescritos em um único arquivo de tema (hoje, `src/app/global.css`). A seção 7 da referência traz uma proposta de mapeamento `--zen-*` → token do Sentinel, ainda a validar na E0.1.
- **Componentes próprios:** `src/components/ds/`, só onde o react-zen não cobre o padrão (shell, page header, section nav, stat, empty state, confirmação, toaster etc.).

## O que a E0 precisa fechar aqui

1. Tokens: cores semânticas (claro e escuro, com o contraste AA testado), tipografia, espaçamento, raios, sombras, z-index e movimento.
2. Layout: largura máxima (1152 px; 768 px em formulários), padding, breakpoints (640/768/1024), grids, sidebar (240 px) e gaveta (288 px), top bar (56 px).
3. Componentes: cada um com variantes, tamanhos e estados, e o nome igual ao do FigCraft.
4. Padrões: formulários e validação, estados (carregando → erro → vazio → conteúdo), confirmações destrutivas, tabelas (que viram cartões no celular), toasts, gráficos e acessibilidade.
5. Copy: o tom e o formato dos rótulos (verbo + objeto), sempre via i18n.
6. FigCraft: caminho do arquivo **Umami · Redesign do painel** (`.figcraft`) e das páginas Fundação, Componentes, Telas, Interações e Celular. O design system e os layouts são feitos só no FigCraft, pelo MCP `figcraft-app`.
