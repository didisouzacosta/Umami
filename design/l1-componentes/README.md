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
- **Fonte:** o rótulo está em SemiBold porque a Inter Medium não está instalada no Mac do FigCraft; o código usa
  500 (Medium). Trocar no arquivo quando a fonte estiver instalada.
