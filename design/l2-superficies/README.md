# L2 · Superfícies e dados (FigCraft)

Quadros da fase de layout do redesign (UMR-82), no arquivo `design/umami-redesign.figcraft`, página
**Componentes**, quadros **Superfícies e dados · Claro** e **Superfícies e dados · Escuro**. O escuro usa instâncias
dos mesmos componentes, no modo Escuro das variáveis. Decisões do grooming na tarefa do Kaneo.

**Grid dos quadros** (regra de diagramação de `.claude/redesign/design-system.md`): conteúdo de 1296 px em 12 colunas
com gutter de 24 px. Cada exemplo ocupa colunas inteiras (3 cartões de 4 colunas, 4 cartões de métrica de 3, lista
em 6 + 6, peças da tabela em 4 + 4 + 4). Espaços só da escala 4, 8, 12, 16, 24, 32 e 48; cartões da mesma linha com
a mesma altura.

**Cantos como os da Apple** (regra de `.claude/redesign/design-system.md`): todo raio usa canto contínuo
(`cornerSmoothing` 0,6) e as peças encostadas na borda são concêntricas (raio interno = raio externo − recuo): tabela
10 com recuo 4 e linhas 6, troca de visão 10 com recuo 4 e itens 6. A configuração de auditoria do arquivo aceita a
escala de raio documentada (2, 4, 6, 8, 10, 12, 14, 18 e cápsula).

**Hover em tudo que se toca:** linha de lista, linha de tabela, célula de cabeçalho ordenável, troca de visão,
cartão de métrica e abas têm variante de hover nos dois quadros.

## L2.1 · Cartão e cartão de métrica (aprovado)

`l2-1-cartoes-claro.png`, `l2-1-cartoes-escuro.png`

- **Cartão (Panel):** raio 10, `surface` com borda `border`, sem sombra, padding 24, gap 16. Título 14 px
  SemiBold em `fg`, descrição 13 px em `fg-muted` (só onde o painel já tem descrição). Ferramentas à direita:
  botão de ícone outline sm e tela cheia (quiet sm, ícone de maximizar). Propriedades: Título, Descrição, Mostrar
  descrição, Ferramentas. A área cinza marca onde entra o conteúdo.
- **Cartão de métrica:** padding 24, gap 8, raio 10. Rótulo 12 px `fg-muted` com ícone de dica, valor 28 px
  SemiBold (estilo metric) em `fg`, selo de variação da L1.4. Estados Padrão · Hover (`subtle`, borda
  `border-strong`) · Selecionado (`accent-subtle`, borda `accent`, rótulo e dica em `accent-text`) · Foco (anel
  padrão). Propriedades: Rótulo, Valor, Dica, Variação.
- O botão de tela cheia é uma instância do botão de ícone da L1 (quiet sm) com o ícone trocado pela propriedade
  **Ícone** (troca de instância), que o conjunto da L1 ganhou nesta tarefa. A aparência da L1 não mudou.
- **No código (E0.4.1):** `src/components/common/Panel.tsx`, `src/components/metrics/MetricCard.tsx` e
  `ChangeLabel.tsx`. A porcentagem continua inteira, como hoje. No celular o recuo do cartão é de 16 px (L4.3).

## L2.2 · Lista, tabela, paginação e DataGrid (aprovado)

`l2-2-tabelas-claro.png`, `l2-2-tabelas-escuro.png`

- **Linha de lista (ListTable):** 32 px, raio 6, barra `accent-subtle` atrás na largura da porcentagem. Rótulo 13 px
  `fg`, valor 13 px SemiBold, porcentagem 13 px `fg-muted`. Hover `subtle`. Cabeçalho 12 px SemiBold `fg-muted`.
  Continua com 10 linhas e o "Mais" que abre a tabela expandida (`?view=`).
- **Tabela:** cabeçalho de 36 px com a célula de ordenação (Nenhuma, Crescente, Decrescente, Não ordenável); linhas de
  44 px sem divisória, raio 6 dentro da tabela (raio 10, recuo 4), hover `subtle` e ações à direita (botão de ícone
  quiet sm). As linhas não são clicáveis. A célula de cabeçalho tem hover em cada ordem (texto `fg`, ou `accent-text`
  quando ordenada).
- **Paginação:** igual à de hoje: "N registros", "Página X de Y", anterior e próximo (instâncias do botão de ícone
  outline sm, com os ícones anterior e próximo; o anterior aparece desabilitado na primeira página).
- **Barra da DataGrid:** busca à esquerda, troca tabela/cartões (segmentado de ícones, com hover no item não
  escolhido) e a ação principal à direita.
- **Celular (375 px):** cada linha vira um cartão de linha (nome, ações e campos com rótulo 12 px `fg-muted` sobre o
  valor 13 px). Sem a troca de visão, porque no celular os cartões já são forçados.
- **No código (E0.4.2):** `components/ds/DataTable.tsx`, `components/common/DataGrid.tsx`, `ViewToggle.tsx`,
  `SortableLabel.tsx` e `Pager.tsx`. Nos cartões, a ordenação fica numa linha acima deles, para não perder a função.

## L2.3 · Abas, rótulo e valor, estados vazios e skeleton (aprovado)

`l2-3-estados-claro.png`, `l2-3-estados-escuro.png`

- **Abas:** sublinhadas, como as do react-zen hoje. Rótulo 13 px SemiBold: `fg-muted` no padrão, `fg` no hover e na
  selecionada, com traço `accent` de 2 px na largura da aba. Cada aba tem 12 px de recuo dos lados (rótulos a 24 px
  um do outro), e o anel de foco, com raio 8, nunca encosta no texto. A barra tem divisória `border` embaixo. Estados
  Padrão · Hover · Selecionado · Foco.
- **Rótulo e valor:** rótulo 12 px `fg-muted` sobre o valor 13 px `fg`, 4 px entre eles. Em grade: 3 colunas no
  desktop e 2 no celular, com 24 px entre colunas e entre linhas.
- **No código (E0.4.3):** a lista em `components/metrics/ListTable.tsx`, as abas em `src/app/controls.css` e o rótulo e
  valor em `components/ds/Details.tsx`. No celular, as abas que não cabem quebram linha.
- **No código (E0.4.4):** os vazios em `components/common/Empty.tsx` e `EmptyPlaceholder.tsx`, o skeleton em
  `components/ds/Skeleton.tsx` e o erro em `components/common/ErrorMessage.tsx`.
- **Estados vazios:** compacto, dentro de um cartão com dados (só a mensagem, centrada na área do conteúdo); completo,
  quando a tela inteira está vazia (ícone num quadrado de 40 px `accent-subtle` com raio 10, título 14 px SemiBold,
  descrição 13 px `fg-muted` e a ação; 16 px entre os grupos).
- **Skeleton:** blocos `subtle` com raio 4 no lugar dos pontos de carregamento, com a forma e o espaço do conteúdo que
  vai entrar: cartão de métrica, gráfico, lista e tabela.
- **Ícones do botão de ícone:** menu, maximizar, anterior e próximo, 16 px, traço da cor do estado. No código vêm do
  lucide (`Menu`, `Maximize`, `ChevronLeft`, `ChevronRight`).
