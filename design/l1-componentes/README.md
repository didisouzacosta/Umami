# L1 · Componentes base (UMR-81)

Quadros exportados da página **Componentes** do `design/umami-redesign.figcraft`: "Componentes · Claro" e
"Componentes · Escuro" (as mesmas instâncias com as variáveis no modo Escuro). Forma do Himetrica
(`.claude/redesign/himetrica-reference.md`), cores da E0.2.

## L1.1 · Botão (aprovado em 2026-12-11)

`l1-1-botao-claro.png`, `l1-1-botao-escuro.png`

- **Botão:** Variante `primary` · `outline` · `quiet` · `danger` · `zero` (nomes do zen); Tamanho `md` (36 px,
  padding 16) e `sm` (32 px, padding 12); Estado Padrão · Hover · Pressionado · Foco · Desabilitado · Carregando.
  Propriedades: Rótulo (texto) e Ícone (liga/desliga). Raio 8, gap 8, texto 13 px.
- **Botão de ícone:** quadrado (36 e 32 px), `primary` · `outline` · `quiet`, Padrão · Hover · Foco · Desabilitado.
- **Cores:** primary `accent` (hover `accent-hover`); outline `surface` + borda `border-strong`; quiet sem fundo,
  hover `subtle`, pressionado `border`; danger `error` com texto em `canvas` (contraste ≥ 4,5:1 nos dois temas);
  zero em `accent-text`, sublinhado no hover.
- **Foco:** anel de 2 px em `accent` com folga de 2 px em `surface`. **Desabilitado:** opacidade 50%.
- **Fonte:** rótulo em SemiBold (600), decidido na E0.3: o código usa o peso dos quadros aprovados.
- **No código (E0.3.1):** `src/app/controls.css`. O `zero` daqui (link de texto) é a variante `link` do zen.
- **O "+" dos quadros** foi desenhado sem a margem do ícone do lucide; o código usa o ícone real, um pouco menor.

## L1.2 · Campos (aprovado em 2026-12-11)

`l1-2-campos-claro.png`, `l1-2-campos-escuro.png`

- **Campo:** Tipo Texto · Senha (com olho) · Busca (lupa, placeholder em `fg-subtle`) · Select · Combobox
  (chevron) · Textarea (88 px); Estado Padrão · Hover · Foco · Desabilitado · Inválido. 36 px, raio 8, padding 12,
  gap 8, texto 13 px.
- **Cores:** fundo `surface`, borda `border-strong`; hover borda `fg-subtle`; foco borda `accent` com halo de 3 px
  em `accent-subtle`; desabilitado fundo `subtle`, borda `border`, texto `fg-subtle`; inválido borda `error`.
- **Campo de formulário (FormField):** rótulo 13 px SemiBold em `fg`, campo, mensagem em caption `fg-muted`; no
  inválido a mensagem é o erro em `error`. Gap 8. Propriedade: Rótulo.
- **No código (E0.3.2):** `src/app/controls.css`. No celular o texto é 16 px, para o iPhone não dar zoom ao focar; 13 px
  a partir de 768.

## L1.3 · Seleção (aprovado em 2026-12-11)

`l1-3-selecao-claro.png`, `l1-3-selecao-escuro.png`

- **Checkbox:** caixa 16 px, raio 4, rótulo 13 px; Valor Desmarcado · Marcado · Indeterminado × Estado Padrão ·
  Hover · Foco · Desabilitado. Desmarcado em `surface` com borda `border-strong` (hover `fg-subtle`); marcado e
  indeterminado em `accent` (hover `accent-hover`) com a marca em `accent-fg`.
- **Switch:** trilho 32 × 18, bolinha 14 (`accent-fg`, sombra `shadow-overlay`). Desligado em `fg-subtle` (hover
  `fg-muted`), para passar de 3:1 sobre o fundo; ligado em `accent` (hover `accent-hover`). O padding de 2 px do
  trilho fica fora da grade de 4 de propósito.
- **Segmentado:** um controle só para ToggleGroup e FilterButtons. Fundo `subtle`, raio 8, padding 4, gap 4 (36 px,
  como os campos); segmento 28 px, raio 6, 13 px SemiBold em `fg-muted`. Estados: Padrão · Hover (`fg`) ·
  Selecionado (`surface`, borda `border`, sombra) · Foco (anel de 2 px em `accent`) · Desabilitado.
- **Slider:** trilho 4 px em `border-strong`, parte preenchida em `accent`, pegador 16 px em `surface` com borda
  `accent`. Hover com halo `accent-subtle` de 4 px; foco com o anel padrão.
- **Anel de foco (vale para todos):** no FigCraft o primeiro efeito da lista fica por baixo. O anel é
  `accent` com spread 4 primeiro e `surface` com spread 2 por cima, o que deixa a folga de 2 px visível também nos
  componentes cheios. Os botões e botões de ícone foram corrigidos e os PNGs da L1.1 reexportados.
- **No código (E0.3.3):** `src/app/controls.css`. No segmentado, a borda do selecionado não aumenta o segmento: a
  largura é dividida entre todos, e o grupo fica com os mesmos 248 px. O slider ficou de fora (sai com o replay, UMI-43).

## L1.4 · Indicadores (aprovado em 2026-12-11)

`l1-4-indicadores-claro.png`, `l1-4-indicadores-escuro.png`

- **Selo de status:** 20 px, raio 10, padding 8, texto 12 px SemiBold. Tom Neutro (`subtle` / `fg-muted`) ·
  Accent (`accent-subtle` / `accent-text`) · Sucesso · Aviso · Erro · Info (fundo `*-bg`, texto no tom).
  Propriedade: Rótulo.
- **Selo de variação:** mesma forma, com seta. Sentido Alta boa · Baixa boa (verde) · Alta ruim · Baixa ruim
  (vermelho) · Estável (cinza, traço). A cor diz se é bom, a seta diz o sentido: a taxa de rejeição subindo usa
  "Alta ruim".
- **Tag:** 24 px, raio 6, texto 12 px, `surface` com borda `border`; botão de remover de 16 px. Hover: borda
  `border-strong` e remover com fundo `subtle`. Propriedades: Rótulo e Removível.
- **Chip de filtro:** 28 px, raio 14, borda `border-strong`; campo em `fg-muted`, valor em SemiBold, × em
  `fg-subtle`. Estados Padrão · Hover (`subtle`) · Ativo (`accent-subtle`, borda `accent`, valor em `accent-text`)
  · Foco. Propriedades: Campo e Valor.
- **Luz de status:** ponto de 8 px com halo de 2 px no `*-bg` do tom, rótulo 13 px. Tons Ativo · Aviso · Erro ·
  Inativo (`fg-subtle`, sem halo) · Info.
- **Avatar:** Redondo (pessoa) e Quadrado (site, raios 8 · 6 · 4) em 32 · 24 · 20 px. Fundo `accent-subtle`,
  iniciais em `accent-text` SemiBold, 12 px no 32 e 11 px nos menores. Propriedade: Iniciais.
- **No código (E0.3.4):** selo, tag e luz de status em `src/app/controls.css`; avatar em `src/components/ds/Avatar.tsx`.
  O selo de variação é o `ChangeLabel` (E0.4.1); o chip de filtro é o `FilterChip` (E0.6.7).
