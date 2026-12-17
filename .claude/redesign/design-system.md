# Design system do Umami

> **Status: E0.1 concluída em 2026-12-11; aprovada em 2026-12-10** (base react-zen 0.255, accent violeta, texto padrão de 13 px; ver [Escolha da base e decisões](#escolha-da-base-e-decisões-e013)). E0.2 a E0.7 a fazer. Este arquivo vira a fonte única do design system quando a E0 for aprovada. Até lá, nenhuma tela é redesenhada.

## Ponto de partida

- **Referência visual:** desde 2026-12-11 (UMR-80), a **forma** vem do Himetrica ([`himetrica-reference.md`](himetrica-reference.md): estrutura, navegação, cartões, gráficos) e as **cores** continuam as do Sentinel, já aplicadas na E0.2 ([`sentinel-reference.md`](sentinel-reference.md), seção 1). O código não é compartilhado com nenhum dos dois.
- **Onde o tema mora:** os tokens `--zen-*` do react-zen, sobrescritos em um único arquivo de tema nosso (`src/app/theme.css`, criado na E0.2). O mapeamento validado está em [Mapeamento de tokens](#mapeamento-de-tokens-sentinel--react-zen-0255).
- **Componentes próprios:** `src/components/ds/`, só onde o react-zen não cobre o padrão (shell, page header, section nav, stat, empty state, confirmação, toaster etc.).

## Princípio número 1: diagramação

Pedido do Adriano em 2026-12-11: **o primor do redesign é a diagramação do conteúdo; o estilo vem depois.** Antes de
cor, sombra ou ícone, cada quadro do FigCraft e cada tela no código tem de acertar a relevância do conteúdo, o
posicionamento, o espaçamento e o alinhamento. Um quadro bonito fora do grid não é aprovado.

- **Hierarquia pela relevância:** o que o usuário mais procura fica em cima e à esquerda, e é o maior. Cada bloco
  responde a uma pergunta; o que não responde a nada sai ou desce.
- **Grid de colunas:**
  - desktop (1024 px ou mais): 12 colunas, gutter 24 px, conteúdo de até 1152 px (12 × 74 + 11 × 24);
  - tablet (768 a 1023 px): 8 colunas, gutter 16 px, margem 24 px;
  - celular (até 767 px): 4 colunas, gutter 16 px, margem 16 px.

  Cartões, tabelas e campos ocupam colunas inteiras (3, 4, 6 ou 12 no desktop) e começam e terminam na borda de uma
  coluna. Nada fica com largura "do jeito que coube".
- **Espaçamento é a parte principal da diagramação** (pedido de 2026-12-11): nada de conteúdo colado. A escala segue a
  do iOS: 2, 4, 8, 12, 16, 24, 32, 40, 48 e 64, e nenhum outro valor. O 2 fica só para ajustes finos (trilho do
  switch, rótulo colado ao valor). Irmãos do mesmo nível têm sempre o mesmo espaço entre si; o espaço cresce com o
  nível (dentro de um campo < entre campos < entre cartões < entre seções). Na dúvida, o passo maior.
- **Cantos arredondados em tudo:** botões, campos, chips, cartões, linhas com hover, menus, skeletons e o anel de foco
  têm raio. Escala de raio: 4 (skeleton, foco de texto), 6 (controles pequenos e linhas de lista), 8 (botões, campos, linhas de tabela, áreas
  internas), 10 (cartões), 16 (cartão da autenticação no tablet), 24 (painéis grandes, como o da autenticação), 999 (selos, avatares redondos, chips). Nada com canto vivo, a não ser divisórias.
- **Cantos como os da Apple** (pedido de 2026-12-11; HIG e *Meet Liquid Glass*, WWDC 2025): três tipos de forma, e
  cada elemento é um deles.
  - **Concêntrica:** a peça encostada perto da borda de um contêiner tem raio interno = raio externo − recuo, para os
    cantos correrem paralelos. Exemplos: tabela 10 com recuo 4 e linhas 6; segmentado 10 com recuo 4 e segmentos 6;
    chip 12 com o botão de remover 8 a 4 px da borda. Quando o recuo é igual ou maior que o raio externo (cartão 10
    com recuo 24), a peça interna não depende do contêiner e usa o raio da escala dela.
  - **Fixa:** raio da escala que não muda com o tamanho (botões, campos, cartões).
  - **Cápsula:** raio igual à metade da altura (999), para selos, chips e avatares.
  - **Cantos contínuos:** todo raio usa curva contínua (squircle), não o arco circular. No FigCraft é
    `cornerSmoothing` 0,6, a suavização do iOS. No código, `corner-shape: var(--ds-corner-shape)` (`superellipse(1.1)`, a
    mais próxima do FigCraft na medição da E0.3.1; o `squircle` puro sai quadrado demais) como melhoria progressiva
    sobre o `border-radius`: quem não tem suporte vê o canto comum, sem dependência nova.
  - O anel de foco (sombra com espalhamento) segue o raio do elemento por fora, concêntrico por construção.
- **Recuo interno mínimo em tudo** (pedido de 2026-12-11): nenhum conteúdo encosta na borda, no fundo ou no anel de
  foco do elemento que o contém. Todo elemento com fundo, borda, hover com fundo ou anel de foco tem recuo de pelo menos
  8 px nos lados (12 em controles com texto, como segmentos e abas) e 4 em cima e embaixo quando a altura não é fixa.
  Abas sublinhadas também: o recuo fica dentro da aba, e o espaço entre elas vem dele.
- **Nada cortado no celular** (pedido de 2026-12-12): em 375 px todo elemento se adapta à largura. Nada passa da
  margem, some por recorte ou rola na horizontal.
  - Seletor de período, campos, botões principais e blocos de código ocupam a largura toda do conteúdo.
  - Chips e grupos de botões quebram linha. Código, URLs e caminhos longos também.
  - Abas: rótulo curto, para caberem todas. Quando não cabem nem assim (cinco opções, por exemplo), viram um Select de
    largura toda.
  - Contêiner de campo não recorta (`overflow: visible`): o anel de foco aparece inteiro nos quatro lados, em
    qualquer largura.
  - Antes do PNG, conferir os limites de cada camada contra a largura do quadro.
- **O título tem a linha dele** (pedido de 2026-12-14): nenhum controle largo espreme o título. No tablet, o seletor de
  período desce para a linha do filtro, à direita; o cabeçalho fica só com título e botões de ícone. No celular, o período
  tem uma linha própria. Vale para todos os cabeçalhos; os quadros de 768 da L5, da L8 e da L9 foram refeitos assim na
  L11.
- **Hover em todo elemento interativo:** tudo o que pode ser tocado, selecionado ou movido tem estado de hover no
  FigCraft e no código (botões, campos, abas, linhas de lista e de tabela, cabeçalhos ordenáveis, chips, tags,
  segmentos, cartões de métrica clicáveis, itens de menu, controles de arrastar). Cada componente interativo é
  revisado com a pergunta "onde está o hover?" antes do PNG.
- **Alinhamento:** tudo se alinha a uma borda de coluna ou à borda de conteúdo do pai. Textos de cartões lado a lado
  começam na mesma linha de base; cartões da mesma linha têm a mesma altura; números se alinham à direita nas tabelas
  e nas listas.
- **No FigCraft:** os quadros usam auto layout ou grid (`layout: grid`, `columnTracks`), nunca posição solta; o
  `design.audit` roda com grid de 4 px antes de cada PNG.

## Onde estamos

Diagnóstico do visual atual (E0.1.1, `UMR-69`, medido em 2026-12-10 na `develop` em `944870c5e`). Só fatos: a escolha da base e as decisões ficam para a E0.1.3 (`UMR-71`). A coluna **Medida** aponta o comando de contagem em [Como medir](#como-medir), rodado da raiz do repositório com o `node_modules` instalado.

| Área | Como é hoje | Número | Origem | Medida |
|---|---|---|---|---|
| Framework de UI | `@umami/react-zen` (Tailwind 4.1 compilado dentro do pacote; o app não usa Tailwind direto). | Versão **0.255.0** (`^0.255.0`); importado em **345 de 549** `.tsx` (fora os testes) | `package.json`, `node_modules/@umami/react-zen/package.json` | M1, M2 |
| Componentes mais usados | Layout e texto por props do zen no JSX. | **88** nomes importados. Arquivos que importam: `Column` 175, `Row` 159, `Text` 130, `Button` 120, `Icon` 99, `Grid` 54, `ListItem` 44, `Select` 38, `Loading` 38, `Dialog` 34, `TextField` 33, `Modal` 31 | `src/**/*.tsx` | M3 |
| CSS do zen | O app importa o `styles.full.css` (405 KB, com o Tailwind do pacote); o `styles.css` (17 KB, só tema) não é usado. | 1 import | `src/app/layout.tsx:11` | — |
| Tokens `--zen-*` | Paleta neutra em `oklch` (5 opções por `[data-palette]`), superfícies, texto, borda, interação, status, camadas, raio, sombra, padding, gap e fontes. | **53** tokens (11 de paleta + 42 semânticos); o código do app usa **24** deles | `node_modules/@umami/react-zen/styles.css` (bloco `:root`), `src/**` | M4, M5 |
| Tema do app | Um arquivo sobrescreve o zen: fonte (`--zen-font-family` = Inter), accent (`--zen-primary` = `oklch(62.3% 0.214 259.815)`, o azul-500 do Tailwind) e `--zen-primary-fg`, em claro e escuro. Fundo do `body` = `--zen-surface-raised`; texto base 0.875 rem. O resto é ajuste de autofill, textarea de código e do player do rrweb. | 120 linhas; 3 tokens sobrescritos | `src/app/global.css` | — |
| Claro e escuro | O zen troca os tokens por `[data-theme="dark"]` e `.dark` (padrão claro em `:root` e `[data-theme="light"]`). | 2 temas | `styles.css` (linha 166) | — |
| Troca de tema | `useTheme` do zen: grava `data-theme` no `<html>` e persiste no `localStorage` (chave `theme`; paleta em `zen.palette`); sem preferência, segue `prefers-color-scheme`. O `ZenProvider` fica em `src/app/Providers.tsx`. | **13** arquivos usam `useTheme`: 2 trocam o tema (`ThemeSetting`, `UserButton`), 1 inicia o tema do compartilhamento (`SharePage`), 10 só leem o tema para colorir gráfico ou mapa | `node_modules/@umami/react-zen/dist/index.mjs` (`THEME_STORAGE_KEY`), `src/**` | M6 |
| CSS Modules | Usados em métricas, gráficos, modais e relatórios (jornadas, heatmap, performance). | **15** `.module.css`, com **21** hex em 3 deles (`Heatmap`, `ChartAnnotationMarkers`, `Badge`) | `src/**/*.module.css` | M7, M10 |
| Estilo inline | `style={{…}}` no JSX, ao lado das props do zen. | **278** ocorrências em **116** arquivos | `src/**/*.tsx` | M8 |
| Hex em `.tsx` | Cores soltas: `theme-color`, `mask-icon` e `TileColor` no layout; `OTHER_COLOR` (`#a0a0a0`) nos eventos; `#fff` no logo; `#8601B0` e `#f15bb5` no gráfico de visualizações. | **11** ocorrências em **4** arquivos | `src/app/layout.tsx`, `src/app/(main)/websites/[websiteId]/events/BoardEventProperties.tsx`, `src/components/svg/LogoWhite.tsx`, `src/components/metrics/PageviewsChart.tsx` | M9 |
| Gráficos | Chart.js 4 (`chart.js` `^4.6.1`, `chartjs-adapter-date-fns`), aliasado para um stub no build da Cloudflare; mapa com `react-simple-maps` (trocado pelo `DotMap` na E0.6.9). Cores fixas em hex: `THEME_COLORS` (claro/escuro: primary `#2680eb`, texto, linha, preenchimento) e `CHART_COLORS` (12 cores), derivadas em `getThemeColors` com `colord`. O primary dos gráficos (`#2680eb`) não é o accent do tema (azul-500). | Chart.js importado em **2** arquivos; `THEME_COLORS`/`CHART_COLORS` em **12** arquivos; **20** hex em `constants.ts` | `src/components/charts/Chart.tsx`, `src/components/metrics/Legend.tsx`, `src/lib/constants.ts:245`, `src/lib/colors.ts`, `cloudflare/stubs/chart.js` | M11 |
| Fontes | Inter pelo `next/font/google` (subset `latin`, `display: swap`, variável `--font-inter`): baixada no build e servida pelo próprio app, sem chamada ao Google em tempo de execução. Mono = pilha do sistema (`--zen-font-family-mono`). | 1 família | `src/app/layout.tsx:14` | — |
| Ícones | lucide-react `^1.74.0`. O app reexporta só os que usa em `src/components/icons.ts`; no Worker, `lucide-react` é aliasado para `cloudflare/stubs/lucide-react.js` (ícones do app + do zen), regenerado por `node cloudflare/stubs/generate-lucide-react.mjs`. Há ainda 45 componentes SVG próprios (logos, bandeiras etc.). | **90** ícones em `icons.ts`, usado em **153** arquivos; **11** arquivos importam `lucide-react` direto; **121** ícones no stub | `src/components/icons.ts`, `cloudflare/stubs/lucide-react.js`, `next.config.ts:276`, `src/components/svg/` | M12 |
| Responsivo | Breakpoints do zen: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 px. `useMobile` (`src/components/hooks/useMobile.ts`) trata `base`/`sm`/`md` como celular. Abaixo de `lg`, o `App` troca o `SideNav` pelo `MobileNav`. | `useMobile` em **38** arquivos; props responsivas (`{ base: … }`) em **29** | `node_modules/@umami/react-zen/dist/index.mjs` (`breakpoints`), `src/app/(main)/App.tsx:82` | M13 |
| Largura do conteúdo | `PageBody` com `maxWidth` padrão de 1320 px (sobrescrevível por prop). | **1320 px** | `src/components/common/PageBody.tsx:6` | — |
| `theme-color` | Claro `#fafafa` (igual ao `--zen-surface-raised` claro); escuro `#2f2f2f` (o fundo escuro do zen é `palette-800`, cerca de `#262626`). Manifesto: `theme_color` e `background_color` `#ffffff`; `TileColor` `#da532c`; `mask-icon` `#5bbad5`. | 2 `<meta>` | `src/app/layout.tsx:43-46`, `public/site.webmanifest`, `public/browserconfig.xml` | — |
| Testes | Vitest com `jsdom` e Testing Library. Herdados do upstream, **38** testes de tela (`*.test.tsx`); unitários, **167** `*.test.ts`. Regra atual: só testes unitários; teste de tela que quebrar com uma mudança nossa é apagado, nunca reescrito, e nenhum novo é criado. | 38 + 167 | `vitest.config.ts`, `AGENTS.md` | M14 |

Diferenças em relação à descrição da `UMR-69`: o zen aparece em 355 `.tsx` contando os 10 testes que o mocam (345 sem eles); são 53 tokens `--zen-*`, não 43; e o hex em `.tsx` está em 4 arquivos, não 3 (o quarto é o `LogoWhite.tsx`).

### Como medir

```bash
Z=node_modules/@umami/react-zen
# M1: versão do zen
node -p "require('./$Z/package.json').version"
# M2: .tsx fora os testes, e quantos importam o zen
find src -name '*.tsx' -not -name '*.test.tsx' | wc -l
grep -rl --include='*.tsx' --exclude='*.test.tsx' "@umami/react-zen" src | wc -l
# M3: componentes do zen por número de arquivos que os importam (wc -l da lista única = nomes distintos)
find src -name '*.tsx' -not -name '*.test.tsx' -print0 | xargs -0 cat | tr '\n' ' ' \
  | grep -oE "import \{[^}]*\} from '@umami/react-zen'" \
  | sed -E "s/import \{//; s/\} from '@umami\/react-zen'//" | tr ',' '\n' \
  | sed -E 's/^[[:space:]]+|[[:space:]]+$//g; s/^type //' | grep -v '^$' | sort | uniq -c | sort -rn | head -12
# M4: tokens --zen-* definidos (total e de paleta)
grep -oE -- '--zen-[a-z0-9-]+[[:space:]]*:' $Z/styles.css | sed 's/[[:space:]]*://' | sort -u | wc -l
grep -oE -- '--zen-palette-[0-9]+[[:space:]]*:' $Z/styles.css | sed 's/[[:space:]]*://' | sort -u | wc -l
# M5: tokens --zen-* usados pelo app
grep -rhoE --include='*.ts' --include='*.tsx' --include='*.css' -- '--zen-[a-z0-9-]+' src | sort -u | wc -l
# M6: arquivos que usam useTheme
grep -rl --include='*.tsx' --include='*.ts' --exclude='*.test.*' "useTheme" src | wc -l
# M7: CSS Modules
find src -name '*.module.css' | wc -l
# M8: style={{ (ocorrências e arquivos)
grep -rho --include='*.tsx' --exclude='*.test.tsx' 'style={{' src | wc -l
grep -rl --include='*.tsx' --exclude='*.test.tsx' 'style={{' src | wc -l
# M9: hex entre aspas em .tsx (ocorrências e arquivos)
grep -rhoE --include='*.tsx' --exclude='*.test.tsx' "['\"]#[0-9a-fA-F]{3,8}\b" src | wc -l
grep -rlE --include='*.tsx' --exclude='*.test.tsx' "['\"]#[0-9a-fA-F]{3,8}\b" src | wc -l
# M10: hex nos CSS Modules (ocorrências e arquivos)
grep -rhoE "#[0-9a-fA-F]{3,8}\b" src --include='*.module.css' | wc -l
grep -rlE "#[0-9a-fA-F]{3,8}\b" src --include='*.module.css' | wc -l
# M11: Chart.js, THEME_COLORS/CHART_COLORS e hex em constants.ts
grep -rlE --include='*.ts' --include='*.tsx' --exclude='*.test.*' "from '(chart\.js|chartjs-|react-chartjs)" src | wc -l
grep -rlE --include='*.ts' --include='*.tsx' --exclude='*.test.*' "THEME_COLORS|CHART_COLORS" src | wc -l
grep -cE "'#[0-9a-fA-F]{6}'" src/lib/constants.ts
# M12: ícones em icons.ts, no stub, arquivos que usam icons.ts e que importam lucide-react direto
awk '/^export \{/,/\} from .lucide-react.;/' src/components/icons.ts | grep -cE '^\s+[A-Z][A-Za-z0-9]*,?$'
awk '/^export \{/,/\} from /' cloudflare/stubs/lucide-react.js | grep -cE '^\s+[A-Z][A-Za-z0-9]*,?$'
grep -rl --include='*.ts' --include='*.tsx' --exclude='*.test.*' "from '@/components/icons'" src | wc -l
grep -rl --include='*.ts' --include='*.tsx' --exclude='*.test.*' "from 'lucide-react'" src | wc -l
# M13: useMobile e props responsivas
grep -rlE --include='*.tsx' --exclude='*.test.*' "useMobile\(" src | wc -l
grep -rlE --include='*.tsx' --exclude='*.test.*' "\{ ?base: " src | wc -l
# M14: testes de tela e unitários
find src -name '*.test.tsx' | wc -l
find src -name '*.test.ts' | wc -l
```

## Redesign do upstream (avaliação)

Experimento local da E0.1.2 (`UMR-70`, 2026-12-10): `upstream/redesign` (`a6936c97d`) juntada com a `develop` (`8bbd29c5f`) numa worktree descartável, com build da Cloudflare, medida do bundle e teste com `pnpm dev`. Sem upload, sem PR; worktree e branch apagadas no fim. Só fatos: a escolha da base fica para a E0.1.3 (`UMR-71`).

**Resultado: critério 1 parcial, critério 2 reprovado, critério 3 parcial.** Pela regra da E0.1, a base nova não é recomendada como está. A branch também não está na `master` do upstream (veja Maturidade), então a E0.1.3 decide entre esperar a publicação ou seguir sobre o zen 0.255.

### Os três critérios

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| 1 | Compila e abre com a nossa adaptação | **Parcial** | **Compila** (`pnpm build` sem erro) e **abre** (`pnpm dev`): login por Magic Link, lista de sites, criar site, visão geral do site com o gráfico novo (Recharts), Configurações › Segurança; coleta ok (`/script.js` 200, 10 POSTs em `/api/send` 200, 10 linhas em `website_event`). Mas não foi só mecânico: 70 conflitos, ajuste manual em 8 arquivos (lista abaixo), e duas telas nossas continuam quebradas no zen 1.0: `LoginForm` e `MagicLinkPage` usam a API do 0.255 (`onPress`, `isLoading`, `variant="primary"`/`"quiet"`). Na prática, "Enviar de novo" e "Usar outro e-mail" não fazem nada (o React avisa que ignora `onPress`) e o botão principal perde o estilo. `tsc --noEmit`: 19 erros, 5 deles por causa do zen 1.0 nessas duas telas e 1 no próprio upstream (`ExpandedViewModal`); os outros 13 estão em arquivos que o merge não tocou (`cloudflare/worker.ts`, `cloudflare/migrate-status.test.ts`, `.next/types`). O `wrangler dev` (runtime do Worker) não foi testado. |
| 2 | Bundle do servidor e comprimido crescem no máximo 10% | **Reprovou** | Servidor (`worker.js`): **+16,2%** (12.311.425 → 14.304.750 bytes). Comprimido (gzip do `wrangler`): **+9,95%** (3.365,34 → 3.700,11 KiB), dentro do limite por pouco. Upload total: +14,2%. O Recharts entra no bundle do servidor (124 ocorrências no `handler.mjs`), porque o gráfico renderiza no SSR, diferente do Chart.js, que hoje é trocado por um stub. Como o startup é quase todo parse, ele deve crescer na mesma proporção (estimativa, sem upload). |
| 3 | Tokens aceitam a linha do Sentinel por sobrescrita | **Parcial** | O zen 1.0 troca os `--zen-*` pelos tokens do shadcn (`--background`, `--card`, `--primary`, `--radius`…), e o Tailwind 4 passa a ser compilado pelo app, então os tokens de tema do Tailwind (`--font-*`, `--text-*`, `--shadow-*`, `--spacing`) também podem ser sobrescritos. Dos 23 tokens de cor do Sentinel, **15 têm par direto** e entram só por sobrescrita. **8 não têm par** (`fg-subtle`, `accent-hover`, `accent-subtle`, `accent-text`, `fatal`, `debug`, `backdrop`, `shadow-overlay`), e nenhum `-bg` de status existe. Eles viram tokens nossos, mais regras de CSS por `data-slot`/`data-variant` (o zen 1.0 expõe esses dois atributos) no arquivo de tema. Ainda é sobrescrita, sem fork nem reescrita do zen, mas não só por token. Mapeamento abaixo. |

### O que muda na `upstream/redesign`

- **Dependências** (`package.json`): `@umami/react-zen` `^0.255.0` → `^1.0.16`; entram `@base-ui/react` `^1.8.0`, `recharts` `^3.11.1`, `tailwindcss` e `@tailwindcss/postcss` `^4.3.5`; saem `chart.js`, `chartjs-adapter-date-fns`, `motion` e `node-fetch`. O `engines.pnpm` vira `>=12.3.4` e o `pnpm-workspace.yaml` ganha a opção `permissions`, que o pnpm 12.3.4 não reconhece (o `pnpm install` falha até ela sair).
- **react-zen 1.0** (1.0.16 e 1.0.17 publicados em 2026-12-07): sobre o Base UI, no padrão do shadcn ("base-vega"). Componentes com `data-slot` e `data-variant`; variantes de botão `default`, `outline`, `secondary`, `ghost`, `destructive` e `link`. Sem `Modal` (vira `Dialog` + `DialogContent`). `Column`, `Row`, `Text`, `Grid`, `Box`, `Form*` e `PasswordField` continuam exportados. O pacote importa no topo `shiki/core`, `@tanstack/react-table`, `react-day-picker`, `react-hook-form`, `embla-carousel-react` e `@react-spring/web`, e depende de `lucide-react` `^0.555` (o app usa `^1.74`).
- **Tema:** tokens do shadcn com 5 paletas por `[data-palette]`; escuro pela classe `.dark` (hoje é `[data-theme]`); fundo da página em `--page`, com a barra lateral derivada dele. O app passa a importar `src/app/tailwind.css` (`@import "tailwindcss"` + `@umami/react-zen/styles.css`), e o `global.css` do upstream sobrescreve `--primary` (o mesmo azul-500 de hoje), `--page`, abas, skeleton e diálogo aninhado.
- **Gráficos:** Recharts no lugar do Chart.js, com cores por `--chart-1…5`.
- **Telas:** 607 arquivos (+28.429/−12.249 linhas), 327 deles em `src/app/(main)`: barra lateral e top nav novas, `MetricsChartPanel`, tempo real, erros, performance e atribuição redesenhados, segmented controls e skeletons.

### Maturidade

- **Não está na `master` do upstream** e não há PR dela. A `master` está na 3.5.1 (2026-12-01, último merge em 2026-12-02).
- **114 commits exclusivos**, todos de um autor (Mike Cao), de 2026-11-23 a 2026-12-06: 52 na semana de 23/11 e 62 na de 30/11 (de 3 a 18 por dia). Os "235 commits desde 2026-11-01" do grooming contam também os da `master`. A branch foi atualizada com a `master` em 2026-12-01 (merge-base `1cf3962e2`) e está 4 commits atrás dela.
- Últimos commits (5 e 6/12): ajustes finos (ícone de anotações, toggle de tipo de gráfico, `SECTION_GAP`, páginas de erro), ou seja, ainda em acabamento.

### Conflitos com o fork

- O fork mudou **347** arquivos desde a `upstream/master`, e a `upstream/redesign` mudou **607**; **75** se sobrepõem. Merge simulado (`git merge-tree`): **70 conflitos**.
  - **54** em `public/intl/messages/*.json`: os dois lados acrescentam ou removem chaves; resolvidos por merge de chaves em 3 vias, sem nenhuma chave em conflito real.
  - **3** de pacotes (`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`): união das dependências e lockfile regerado.
  - **13** de código, quase todos onde trocamos senha por Magic Link e o upstream redesenhou a mesma tela: `App.tsx`, `admin/users/UserAddForm.tsx`, `admin/users/UsersTable.tsx`, `admin/users/[userId]/UserEditForm.tsx`, `settings/profile/ProfileSettings.tsx` (apagado pelo upstream), `settings/security/{PasswordChangeButton,PasswordEditForm,UserSecurityPage.test,UserSecurityPage}.tsx`, `login/LoginForm.tsx`, `components/messages.ts`, `modals/PasswordChangeRequiredModal.tsx`, `modals/TwoFactorDisableModal.tsx`.
- Ficar com o nosso lado trecho a trecho quebrou a sintaxe (`App.tsx`, `TwoFactorDisableModal.tsx`). O que funcionou: pegar a versão do upstream e reaplicar o nosso diff de cada arquivo.
- **Ajuste manual necessário (8 arquivos):** reaplicar a remoção de senha em `App.tsx`, `UsersTable.tsx`, `UserEditForm.tsx`, `UserSecurityPage.tsx` e `TwoFactorDisableModal.tsx`; reescrever `SignOutEverywhereButton.tsx` (usava `Modal`) no `Dialog` do zen 1.0; acrescentar 8 ícones ao `src/components/icons.ts` (`ArrowDown`, `ArrowUp`, `ChartLine`, `List`, `ListOrdered`, `MessageSquare`, `Server`, `TrendingDown`) e regerar o stub do lucide; tirar `permissions` do `pnpm-workspace.yaml`. **Falta ainda:** portar `LoginForm.tsx` e `MagicLinkPage.tsx` para o zen 1.0.

### Bundle (mesma máquina, mesmo método)

| Medida | `develop` | `develop` + `upstream/redesign` | Variação |
|---|---|---|---|
| `worker.js` (servidor) | 12.311.425 B | 14.304.750 B | **+16,2%** |
| `handler.mjs` do OpenNext | 12.707.778 B | 14.703.058 B | +15,7% |
| Total Upload (`wrangler`) | 13.716,82 KiB | 15.663,42 KiB | +14,2% |
| gzip (`wrangler`, comprimido) | 3.365,34 KiB | 3.700,11 KiB | **+9,95%** |
| `worker.js` em `gzip -9` | 2.760.218 B | 3.098.718 B | +12,3% |

A base medida agora (12,3 MB e 3,37 MB em gzip) é um pouco menor que os números do `CLOUDFLARE.md` (12,6 MB e 3,7 MB). A comparação vale pelas duas colunas, medidas juntas. Possível mitigação, não testada: um stub do Recharts no servidor, como o do Chart.js (UMI-24.2), se o gráfico puder nascer só no navegador.

### Tokens: Sentinel → react-zen 1.0

Adaptação da seção 7 de [`sentinel-reference.md`](sentinel-reference.md) para os tokens do zen 1.0 (`node_modules/@umami/react-zen/styles.css`, blocos `:root` e `.dark`). Cobre: o token do zen recebe o valor do Sentinel em claro e escuro, nos mesmos seletores do zen e carregado depois dele (como o `global.css` do upstream já faz com `--primary` e `--page`).

| Sentinel | react-zen 1.0 | Cobre? |
|---|---|---|
| canvas | `--page` (fundo do `body`; a barra lateral deriva dele) | Sim |
| surface | `--card`, `--background` | Sim |
| raised | `--popover` (diálogo, menu, toast) | Sim |
| subtle | `--muted`, `--accent` (hover e item ativo), `--secondary` | Sim (no shadcn, `--accent` é o hover neutro, não a cor da marca) |
| sidebar | `--sidebar` (o zen força `var(--page)`: sobrescrever nos mesmos seletores) | Sim |
| border | `--border`, `--sidebar-border` | Sim, mas o `Card` e o `DialogContent` usam `ring-foreground/10`, não `--border`: regra por `[data-slot="card"]`/`[data-slot="dialog-content"]` |
| border-strong | `--input` (borda dos campos) | Sim |
| fg / fg-muted | `--foreground` (+ `--card-foreground`, `--popover-foreground`…) / `--muted-foreground` | Sim |
| fg-subtle | — | Não: token nosso (placeholder e metadados usam `--muted-foreground`) |
| accent / accent-fg | `--primary`, `--ring`, `--sidebar-primary`, `--chart-1` / `--primary-foreground` | Sim |
| accent-hover | — (o botão usa `bg-primary/80`) | Não: regra por `[data-slot="button"][data-variant="default"]:hover` |
| accent-subtle / accent-text | — (links usam `text-primary`) | Não: tokens nossos |
| error | `--destructive` | Sim (sem `-bg`: o zen usa `destructive/10`) |
| warning / info / success | `--warning`, `--info`, `--success` (extensão do zen) | Sim (sem `-bg`: derivar com `color-mix`, como o `.badge-success` do upstream) |
| fatal / debug | — | Não: tokens nossos, se o Umami precisar desses níveis |
| backdrop | — (`bg-black/50` no overlay) | Não: regra por `[data-slot="dialog-overlay"]` |
| shadow-overlay | `--shadow-md` do Tailwind (popover) | Parcial: global, pega tudo que usa `shadow-md` |
| fontes | `--font-sans` (o upstream já põe a Inter), `--font-mono` | Sim |
| raio | `--radius` = 10px dá sm 6, md 8 (botão, campo, popover), lg 10 (cartão), xl 14 (diálogo), 2xl 18 | Quase: diálogo 14 px em vez de 12, bottom sheet 18 em vez de 16 |
| tipografia | `--text-*` do Tailwind; o zen usa `text-sm` (14 px) nos controles | Parcial: o `body-s` de 13 px do Sentinel exige mudar `--text-sm` no app inteiro ou regras por `data-slot` |
| espaçamento | `--spacing` (4 px, igual ao Sentinel) | Sim |
| escuro | classe `.dark` (o zen não lê `[data-theme]`) | Sim, com o tema aplicado como classe |
| gráficos | `--chart-1…5` (Recharts) | Sim, melhor que hoje (`THEME_COLORS` em hex) |

### Como medir

```bash
git fetch upstream redesign master
# maturidade e conflitos, sem worktree
git rev-list --left-right --count upstream/redesign...upstream/master        # 114 4
git log --format='%ad' --date=short upstream/master..upstream/redesign | sort | uniq -c
git merge-tree --write-tree --name-only --no-messages develop upstream/redesign | tail -n +2 | wc -l   # 70
# experimento
git worktree add -b exp/umr-70-upstream-redesign /private/tmp/umr-70-exp develop
cd /private/tmp/umr-70-exp
pnpm install --frozen-lockfile && pnpm build
pnpm exec wrangler deploy --dry-run --outdir /tmp/umr70-base    # "Total Upload … / gzip …"; servidor = tamanho do worker.js no outdir
git merge --no-ff --no-commit upstream/redesign                  # resolver os conflitos (veja acima)
pnpm install --no-frozen-lockfile
node cloudflare/stubs/generate-lucide-react.mjs
pnpm build
pnpm exec wrangler deploy --dry-run --outdir /tmp/umr70-exp
pnpm exec tsc --noEmit
# abrir: Postgres descartável + pnpm dev com variáveis só de teste (sem o .env)
docker run -d --name umr-70-pg -e POSTGRES_USER=umami -e POSTGRES_PASSWORD=umami -e POSTGRES_DB=umami -p 127.0.0.1:25433:5432 postgres:17-alpine
DATABASE_URL=postgresql://umami:umami@127.0.0.1:25433/umami pnpm run db:migrate
DATABASE_URL=postgresql://umami:umami@127.0.0.1:25433/umami APP_SECRET=<teste> ADMIN_EMAIL=<teste> APP_URL=http://localhost:3070 pnpm dev --port 3070
# limpeza
cd - && git worktree remove --force /private/tmp/umr-70-exp && git worktree prune && git branch -D exp/umr-70-upstream-redesign
```

## Escolha da base e decisões (E0.1.3)

Decidido com o Adriano em 2026-12-10 (`UMR-71`), a partir de [Onde estamos](#onde-estamos) e de [Redesign do upstream (avaliação)](#redesign-do-upstream-avaliação).

### Base: react-zen 0.255

- **O redesign segue sobre o `@umami/react-zen` 0.255**, que é o que está no código hoje. A base nova do upstream (react-zen 1.0, Tailwind 4 e Recharts) não passou nos critérios da E0.1: o critério 1 ficou parcial, o 2 reprovou (servidor do Worker +16,2%) e o 3 ficou parcial. A branch dela também não está na `master` do upstream. Esperar o upstream deixaria o UMR parado por prazo desconhecido.
- **Defesas contra o conflito com o upstream:** tema num único arquivo nosso, componentes próprios em `src/components/ds/` e telas trocadas inteiras, nunca remendadas.
- **Reavaliação:** quando o redesign do upstream entrar na `master` dele, uma tarefa do `UMI` reavalia a base: migrar para ela ou parar de trazer a interface do upstream.
- O CSS compilado do zen 0.255 (`styles.full.css`) lê as variáveis de tema do Tailwind 4 que vem dentro dele: `--text-*` (9 usos de `--text-sm`), `--radius-*`, `--spacing` (1.328 usos), `--font-weight-*` e `--default-transition-duration`. Então a linha do Sentinel também entra no 0.255 por sobrescrita, sem fork nem reescrita do zen.

### Mapeamento de tokens: Sentinel → react-zen 0.255

Os valores do Sentinel estão na seção 1.1 de [`sentinel-reference.md`](sentinel-reference.md). O zen define os tokens em quatro seletores (`:root`, `[data-theme="light"]`, `[data-theme="dark"]` e `.dark`). Por isso o nosso arquivo de tema sobrescreve os quatro e é carregado depois do zen. Os tokens que o zen não tem viram tokens nossos com o prefixo `--ds-*`. A E0.2 confere o mapeamento tela a tela, nas capturas.

| Sentinel | react-zen 0.255 | Cobre? |
|---|---|---|
| canvas | `--zen-surface-sunken` e `--ds-canvas` (fundo do `body` e do `TopNav`) | Sim, com o token nosso para o fundo da página |
| surface | `--zen-surface`, `--zen-focus-offset` | Sim |
| raised | `--zen-surface-raised`, `--zen-surface-overlay` | Sim |
| subtle | `--zen-interactive-bg` | Sim (o hover usa border e o pressionado border-strong, senão o hover sumia; UMR-75) |
| sidebar | — | Não: `--ds-sidebar` |
| border | `--zen-border`, `--zen-border-muted`, `--zen-interactive-bg-hover` | Sim |
| border-strong | `--zen-border-strong`, `--zen-interactive-bg-pressed` | Sim |
| fg / fg-muted | `--zen-fg` / `--zen-fg-muted` | Sim |
| fg-subtle | — (`--zen-fg-disabled` tem outro sentido) | Não: `--ds-fg-subtle` |
| accent / accent-fg | `--zen-primary`, `--zen-focus-ring` / `--zen-primary-fg` | Sim |
| accent-hover / accent-subtle / accent-text | — | Não: `--ds-accent-hover`, `--ds-accent-subtle`, `--ds-accent-text` |
| error / warning / info / success (+ `-bg`) | `--zen-status-{error,warning,info,success}` com `-bg` e `-fg` | Sim (melhor que no zen 1.0, que não tem `-bg`) |
| fatal / debug (+ `-bg`) | — | Não: `--ds-fatal`, `--ds-debug` (só se o Umami precisar desses níveis) |
| backdrop | — (`--zen-layer-backdrop` é z-index) | Não: `--ds-backdrop` |
| shadow-overlay | `--ds-shadow-overlay` (a sombra inteira, `0 16px 48px <cor>`), lida pelo `--zen-shadow` | Sim |
| fontes | `--zen-font-family` (Inter), `--zen-font-family-mono` | Sim |
| raios | `--zen-radius` (hoje 6 px) e `--radius-*` do Tailwind | Sim: `--zen-radius` 8 px (controles), `--radius-md` 6, `--radius-lg` 8, `--radius-xl` 12 (diálogo); cartão 10 px em `--ds-radius-card` |
| tipografia | `--text-*` do Tailwind (o zen usa `text-sm` nos controles) | Sim: `--text-sm` vira 13 px/18 px (`body-s`), os outros estilos viram tokens `--ds-text-*` |
| espaçamento | `--spacing` (4 px) | Sim, igual ao Sentinel |
| movimento | `--default-transition-duration` (150 ms) | Sim; menus e toasts com as durações do Sentinel no componente |
| camadas (z-index) | `--zen-layer-*` | Sim, mantidas |
| paleta neutra | `--zen-palette-*` (5 paletas) | Fica: os tokens semânticos deixam de apontar para ela |

### Decisões técnicas

| Tema | Decisão | Por quê | Impacto no bundle do Worker |
|---|---|---|---|
| Arquivo de tema | `src/app/theme.css` (novo, nosso), importado em `src/app/layout.tsx` depois do zen e do `global.css`. O `global.css` do upstream fica como está; a sobrescrita do accent sai dele na E0.2 | Conflito mínimo: um arquivo que o upstream não tem | Nenhum (CSS estático) |
| Cor de destaque | **Violeta do Sentinel** (`#5b4ce6` claro, `#6a59ee` escuro) como accent único em `--zen-primary`, foco, abas e gráficos. Substitui o azul de hoje, que nem era o mesmo no tema e nos gráficos | Linha do Sentinel, decidida com o Adriano | Nenhum |
| Tipografia | **Escala do Sentinel, com 13 px como texto padrão** (`body-s`): `--text-sm` = 13 px/18 px e corpo em 0.8125 rem; os demais estilos (overline 11, caption 12, body 14, heading-s 14, heading-m 16, heading-l 20, display 28, metric 28) como tokens `--ds-text-*`; `tabular-nums` em números | Densidade igual à do Sentinel, decidida com o Adriano | Nenhum |
| Fontes | Inter (já existe) e **JetBrains Mono pelo `next/font/google`**, baixadas no build e servidas pelo próprio app, sem CDN e sem dependência nova | Sem chamada externa em tempo de execução, sem pacote novo | Nenhum no código do Worker: a fonte vai como arquivo estático |
| Tema claro e escuro | Fica o `useTheme` do zen (`data-theme` no `<html>`, `localStorage` `theme`, segue o sistema sem escolha); só os tokens mudam | Não mudar funcionalidade | Nenhum |
| Ícones | `lucide-react` pelo `src/components/icons.ts`; ícone novo → `node cloudflare/stubs/generate-lucide-react.mjs` | O Worker só embarca os ícones do stub | Mínimo (um ícone por vez no stub) |
| Gráficos | **Chart.js continua**; `THEME_COLORS` e `CHART_COLORS` têm os valores dos tokens, um conjunto por tema, e um teste cobra que sejam iguais; a cor sai de `getChartColor(theme, lugar)` (E0.6.1); paleta categórica em `--ds-chart-1…12`, com o accent na primeira | O gráfico já nasce só no navegador (stub no servidor, UMI-24.2); o Recharts entraria no servidor | Nenhum: o Chart.js segue fora do Worker |
| Modais e confirmações | `Modal`/`Dialog` do zen (Base UI: foco preso e devolvido, Esc, `aria`) com o visual pelos tokens; confirmação padronizada num componente `ds`; bottom sheet no celular por CSS; estados de envio no próprio modal (barra indeterminada, comandos bloqueados, botão Carregando, erro num alerta), só nos fluxos que já esperam o servidor (L3.2) | Trocar 64 modais por `<dialog>` nativo arriscaria o comportamento | Nenhum (componentes já no bundle) |
| Toasts | `useToast`/`ToastProvider` do zen, com o visual pelos tokens e a posição do Sentinel (inferior direita; topo no celular) | O zen já tem posição configurável | Nenhum |
| Componentes próprios | `src/components/ds/`, só onde o zen não cobre o padrão: shell, page header, section nav, stat, empty state, confirmação. Nomes iguais aos do FigCraft | Pasta que o upstream não tem | Pequeno, só o que for criado |
| Tokens próprios | Prefixo `--ds-*`, no `theme.css` | Separa o que é nosso do que é do zen | Nenhum |
| Testes | Contraste WCAG AA (≥ 4,5:1) dos pares principais, nos dois temas, como teste unitário que lê o `theme.css` (E0.2); teste de padrões contra hex e medida solta (E0.7) | Só testes unitários (regra do fork) | Nenhum (não vai para o Worker) |

## Arquivo do FigCraft

- **Arquivo:** [`design/umami-redesign.figcraft`](../../design/umami-redesign.figcraft) ("Umami · Redesign do painel"), criado na UMR-72 (2026-12-11) com o FigCraft 0.20.
- **Páginas:** Fundação (tokens, tipografia, espaçamento, raios, sombras, movimento), Componentes, Telas, Interações e Celular. Abre na Fundação.
- **Como abrir para agentes:** `open -a /Applications/FigCraft.app --args --control 7979 --automation-write-root <pasta do repositório>` e o MCP `figcraft-app` (`/Applications/FigCraft.app/Contents/MacOS/figcraft-cli mcp --attach 7979`). O CLI precisa ter a mesma versão do app. Sessão aberta antes do app não conecta ao MCP: abra o app primeiro.
- **Regras:** um editor por vez (arquivo binário); commit a cada quadro aprovado; o dono aprova cada quadro por captura (PNG) antes da implementação.
- **Conferir:** `/Applications/FigCraft.app/Contents/MacOS/figcraft-cli info design/umami-redesign.figcraft` lista as páginas, os estilos e as variáveis.
- **Capturas do "antes":** [`design/e0-1-antes/`](../../design/e0-1-antes/) (UMR-73): oito telas em 375 e 1440 px, claro e escuro.

## Fundação (E0.2.1)

Aprovada pelo Adriano em 2026-12-11 (`UMR-74`). Página **Fundação** de `design/umami-redesign.figcraft`, com dois quadros: "Fundação · Claro" e "Fundação · Escuro".

- **Variáveis:** coleção "Umami · Cores", modos Claro e Escuro, com 37 variáveis:
  - 25 tokens semânticos do Sentinel: superfícies, bordas, texto, destaque, os quatro status com o fundo de cada um, `backdrop` e `shadow-overlay`;
  - as 12 cores dos gráficos, `chart-1` a `chart-12`.
- **Estilos de texto:** overline, caption, body-s, body, heading-s, heading-m, heading-l, display, metric e mono. Fontes Inter e JetBrains Mono, instaladas no FigCraft pelo Google Fonts.
- **`design/tokens.json`:** exportação das variáveis (`variable.export`, formato de variáveis locais do FigCraft). É a fonte da verdade para o teste de sincronia do `theme.css` (E0.2.2) e do `CHART_COLORS` (E0.2.4).
  - As cores vêm em RGBA de 0 a 1 por modo.
  - Quem mudar um token muda no FigCraft, exporta de novo e ajusta o código até o teste passar.
- **Imagens aprovadas:** `design/e0-2-fundacao/fundacao-claro.png` e `fundacao-escuro.png`.
- **Contraste conferido:**
  - os pares da seção 1.1 de `sentinel-reference.md` dão 4,76:1 ou mais nos dois temas;
  - as 12 cores dos gráficos dão 3:1 ou mais sobre o surface, menos laranja, amarelo e verde-água (`chart-2`, `chart-4` e
    `chart-5`) no claro, exceção aprovada na L4.1. Por isso, gráfico com mais de uma série sempre tem legenda.

## Tokens no código (E0.2.2 e E0.2.4)

- **`src/app/theme.css`** (UMR-75, PR #45): carregado em `layout.tsx` depois do zen e do `global.css`, com as cores do `design/tokens.json` nos quatro seletores do zen. O bloco escuro vem depois do claro, e um teste garante essa ordem.
- **Tokens `--ds-*`:** `--ds-canvas`, `--ds-sidebar`, `--ds-fg-subtle`, `--ds-accent-hover`, `--ds-accent-subtle`, `--ds-accent-text`, `--ds-backdrop` e `--ds-shadow-overlay`.
- **`global.css`:** perdeu a sobrescrita do accent azul; o fundo passou a `var(--ds-canvas)`. **`TopNav.tsx`:** a barra e o degradê usam `--ds-canvas`.
- **Gráficos** (UMR-77, PR #44): `THEME_COLORS` usa `accent`, `fg-subtle`, `border`, `canvas` e `border-strong` (`other`) de cada tema; `CHART_COLORS` usa `chart-1` a `chart-12`, com uma lista por tema desde a E0.6.1.
- **Testes:**
  - `src/app/theme.test.ts`: sincronia com o `tokens.json`, contraste AA nos 16 pares da seção 1.1 e ordem dos blocos;
  - `src/lib/chart-colors.test.ts`: paleta igual aos tokens nos dois temas, 3:1 com a exceção escrita, cinza da 13ª série
    em diante, cor pelo nome da série e nenhuma cor solta nos arquivos de gráfico.

  O helper `src/test/design-tokens.ts` lê o `tokens.json` pelo `process.cwd()`, então o vitest roda da raiz do repositório.
- **Como mudar um token:** mude no FigCraft, exporte de novo o `tokens.json` (`variable.export`) e ajuste o `theme.css` ou o `constants.ts` até os testes passarem.

## Componentes base no código (E0.3)

- **`src/app/controls.css`:** o visual da L1 por cima dos controles do zen, num arquivo só, carregado em `layout.tsx`
  depois do `theme.css`. As telas antigas recebem os controles novos sem mudar de código. Componente próprio
  (`src/components/ds/`) só onde o zen não cobre.
- **Especificidade zero:** toda regra fica dentro de `:where()`. Vence os utilitários do zen (que estão em camadas) e
  perde para os CSS Modules e para o `style`. Como tudo empata, a **ordem** decide: base, hover, pressionado, foco,
  desabilitado, carregando. Atenção: um utilitário do Tailwind no `className` de um botão (`px-2`, `bg-…`) perde para
  este arquivo; use `style` ou CSS Module.
- **Seletor do botão:** `:is(button, a)[data-variant][data-size]`, menos os itens do segmentado
  (`data-slot="toggle-group-item"`). O `data-slot` não serve para achar o botão: ele muda quando o botão abre um modal
  ou um menu.
- **Botão (E0.3.1):** rótulo com peso 600; botão sem `variant` igual ao `outline`. O "zero" da L1 (link de texto) é a
  variante `link` do zen: o `zero` do zen é só um embrulho sem estilo, usado em menus e ícones, e fica como está.
- **Campo (E0.3.2):** a caixa é o `input-group` do zen (texto, senha, busca, combobox, textarea), o botão do select e o
  da data, ou um botão nosso com `data-field` (o `MultiSelect`). **Só a caixa desenha o foco** (borda `accent` e halo de
  3 px em `accent-subtle`); o controle de dentro não tem anel (pedido de 2026-12-14). Desabilitado não usa opacidade:
  fundo `subtle` e texto `fg-subtle`. Inválido mantém a borda `error` mesmo com foco.
- **Campo sem borda:** com a classe `border-transparent` (selects da barra do topo), o campo fica fora destas regras.
- **Select inválido:** o zen não leva o `aria-invalid` do `FormField` até o botão do select; a borda `error` vem da
  mensagem de erro ao lado.
- **Checkbox e switch (E0.3.3):** passar o mouse no rótulo também mostra o hover no controle, porque o rótulo marca.
  Desabilitado apaga o controle e o rótulo (50%).
- **Segmentado (E0.3.3):** `ToggleGroup` e `FilterButtons`. Todo segmento tem borda, transparente fora do selecionado,
  para nada andar ao selecionar. Sem espaço na tela, o grupo rola por dentro. A sombra do selecionado é
  `--ds-shadow-control`: a cor do `shadow-overlay`, mais curta.
- **Selo (E0.3.4):** o `Badge` do zen com o visual da L1. O `components/common/Badge` só traduz os nomes usados nas
  telas (`good`, `warning`, `danger`, `gray`) para os tons do zen; o ponto colorido saiu. `default` e `outline` são o
  tom neutro, e `primary` é o accent.
- **Tag (E0.3.4):** só a removível reage ao mouse. A `primary` do zen (numeração dos passos do 2FA) mantém o fundo em
  accent.
- **Luz de status (E0.3.4):** o zen não marca o `StatusLight` com `data-slot`, então o halo acha o ponto pelas classes
  dele; um teste avisa se o zen mudar essas classes. Com cor livre (`color`), não há halo.
- **Avatar (E0.3.4):** `components/ds/Avatar` é o das iniciais (pessoa redondo, site quadrado), ainda sem uso nas telas.
  `components/common/Avatar` é o da sessão: um círculo com uma das 12 cores `--ds-chart-*`, calculada a partir do ID
  (`src/lib/avatar.ts`). A cor vem por token (`var(--ds-chart-N)`), então o avatar segue sozinho a paleta de cada tema. O `@dicebear` saiu do projeto.
- **Cartão (E0.4.1):** o `Panel`. Título e ferramentas na mesma linha, descrição embaixo do título. Recuo de 24 px (16 no
  celular). Use `title` e `description` do `Panel`, não um `Heading` solto.
- **Métrica (E0.4.1):** `MetricCard` dentro de `MetricsBar`, que é uma caixa só com divisórias. Valor e rótulo longos
  quebram linha. Com `onClick` vira botão: hover em `subtle`, selecionado em `accent-subtle`, anel de foco por dentro na
  barra (ela recorta) e por fora no cartão solto.
- **Variação (E0.4.1):** `ChangeLabel`. A seta diz o sentido e a cor diz se é bom (`getChange`, em `src/lib/change.ts`;
  `reverseColors` quando menos é melhor). Sem variação fica cinza, com traço.
- **Tabela (E0.3.5):** use o `DataTable` de `components/ds/DataTable`, nunca o do zen (`DataColumn` continua vindo do
  zen). O cabeçalho e as linhas usam as mesmas colunas (subgrid), e **nenhuma coluna fica menor que o próprio nome**: a
  `width` em px é o alvo, e o nome manda quando for maior (`src/lib/table-columns.ts`). Se ainda faltar espaço, a
  tabela rola por dentro do cartão.
- **Tabela (E0.4.2):** cabeçalho de 36 px, linhas de 44 px sem divisória, hover em `subtle`. O link da primeira coluna é o
  texto forte da linha; os outros seguem a cor da célula, e o sublinhado só aparece no hover. Coluna sem nome é de
  ação: botões de ícone de 32 px, com largura da coluna = 32 px por botão, mais os espaços, mais 16.
- **Cartões (E0.4.2):** o mesmo `DataTable`, com `displayMode="cards"`. A primeira coluna é o título, as de ação ficam ao
  lado dele e as outras viram campos com o rótulo sobre o valor (`splitCardColumns`, em `src/lib/table-cards.ts`).
  Sem `displayMode`, **toda tabela vira cartões no celular**; passe `"table"` só quando houver motivo. A ordenação
  aparece uma vez, acima dos cartões: os quadros não a mostram, mas sem ela o celular perderia a função.
- **Métrica sozinha (E0.4.5):** na `MetricsBar`, a métrica que sobra sozinha na última linha ocupa a linha toda, pela
  largura da própria barra (container query). Ao desenhar uma tela, prefira um número par de métricas.
- **Lista com busca (E0.4.2):** `DataGrid`. Busca de 280 px (largura toda no celular), ações e a troca de visão
  (`ViewToggle`) à direita. Abre em tabela no computador, em cartões no tablet e só em cartões no celular
  (`getDisplayMode`); a escolha da pessoa vale nos dois primeiros. A tabela e a paginação ficam numa caixa com borda,
  que some dentro de um `Panel`, para não haver caixa dentro de caixa.
- **Lista do painel (E0.4.3):** `ListTable`. Linha de 32 px com a barra `accent-subtle` atrás, na largura da porcentagem
  (`getBarWidth`, em `src/lib/list-bar.ts`). O rótulo encolhe com reticências e os números nunca. "Mais" à esquerda.
- **Abas (E0.4.3):** as do zen, com o visual em `controls.css`. O espaço entre elas é o recuo de 12 px de cada uma.
  Quando não cabem, **quebram linha** e o traço acompanha a aba: não use rolagem lateral nem `style` para isso. O nome
  curto e o Select da L8 entram com cada tela, porque dependem de textos novos.
- **Rótulo e valor (E0.4.3):** `Details` e `Detail`, em `components/ds/Details`. Três colunas no computador e duas no
  celular; `compact` fica em duas (popover). Sem valor aparece "—"; zero é valor.
- **Vazio (E0.4.4):** `Empty` (só a frase, dentro de painel) e `EmptyPlaceholder` (ícone, título, descrição e ação). Visual
  em `components/common/Empty.module.css`.
- **Skeleton (E0.4.4):** `components/ds/Skeleton`: `MetricsSkeleton`, `ChartSkeleton`, `ListSkeleton` e `TableSkeleton`
  (cartões no celular). Entra pela prop `skeleton` do `LoadingPanel`, na forma do conteúdo que vai chegar; os pontinhos
  só ficam nos painéis compostos, até a tela de cada um. Pulsa só sem `prefers-reduced-motion`.
- **Erro de carregamento (E0.4.4):** `ErrorMessage`. Com `onRetry`, ganha o botão "Tentar de novo" e `role="alert"`; hoje só o
  `DataGrid` (listas com busca e paginação) passa.
- **Alerta (E0.5.1):** `Alert`, em `components/ds/Alert`, nunca o do zen. `variant` `info` (padrão), `success`, `warning` ou
  `error`, com `title`, `description` e `actions` (botões `sm`: o principal em outline, o outro em quiet). O título quebra
  linha, nunca corta. O erro que o `Form` do zen mostra já tem o mesmo visual. Tudo em `src/app/feedback.css`.
- **Aviso de atualização (E0.5.1):** `UpdateNotice`, um alerta de informação fixo a 16 px do topo, com até 600 px.
- **Toast (E0.5.1):** o `toast()` do zen. Sem `variant` é sucesso; no erro, passe `{ variant: 'error' }`. Fica 3 s, com
  pausa no hover. No celular, no topo e na largura da tela; a partir de 768 px, no canto inferior direito, com 380 px.
- **Ícones de status (E0.5.1):** entram por máscara no CSS (`--ds-icon-*`, em `feedback.css`), com o traçado do lucide,
  porque o toast e o erro do `Form` não aceitam ícone. O zen não marca a variante: o erro sai pelas classes dele, e
  `feedback.test.ts` avisa se uma versão nova do zen as mudar.
- **Paleta dos gráficos (E0.6.1):** `CHART_COLORS` (`src/lib/constants.ts`) tem 12 cores por tema, iguais aos
  `--ds-chart-1…12` e ao `design/tokens.json`. Quem desenha pega o tema com `useTheme` e a cor com
  `getChartColor(theme, lugar)`, com `theme` nas dependências do `useMemo`. Barra empilhada usa `getChartBarColors` (60%
  no fundo, 70% na borda). Quando a cor segue o nome da série, `getChartColorIndexes` escolhe o lugar. Da 13ª série em
  diante a cor é o cinza `THEME_COLORS[theme].other`, sempre opaco: a paleta nunca se repete.
- **Tooltip dos gráficos (E0.6.1):** `ChartTooltip` é o único. Cartão `raised`, borda, raio 10, recuo 8/12 e sombra de
  sobreposição. Título em caption `fg-muted` e uma linha com o ponto de 8 px e o valor em 13 px. Fica a 12 px do cursor,
  e nome longo quebra linha. `ChartTooltipCard` é o cartão sem posição, usado na galeria.
- **Modal (E0.5.3):** `components/ds/Modal`, usado por todo `DialogButton`. `size`: P 400, M 600, G 800 (o padrão) e `full`
  até 1320; nunca largura ou altura soltas. No celular (menos de 768 px), P e M viram painel inferior e G e `full` ocupam
  a tela; `fillPhone` força a tela cheia da L4.2, com 16 de margem. `headerAction` põe um controle antes do × e
  `ModalFooter` prende os botões embaixo, com `start` para o da esquerda. `isRequired` tira o × e qualquer saída.
- **Modal enviando (E0.5.3):** `isSending` ou, dentro do formulário, `useModalSending(isPending)`. Corre a barra de 2 px e
  Esc, × e clique fora param de fechar; o `close` do conteúdo continua fechando. Regras em `src/lib/modal.ts`.
- **Barra de progresso (E0.5.3):** `components/ds/ProgressBar`. Com `value` (0 a 100) mostra o andamento; sem ele, corre.
  `thin` é a de 2 px. Com `prefers-reduced-motion`, pulsa em vez de correr.
- **Modais montados à mão (E0.5.3):** os que ainda usam o `Modal` e o `Dialog` do zen ganham só a moldura e o fundo, em
  `src/app/modals.css`, até passarem para o `components/ds/Modal`.
- **Confirmação (E0.5.4):** `components/ds/Confirmation`, nunca o `AlertDialog` do zen. `Confirmation` é a moldura (P, sem
  ×) e `ConfirmationForm`, o conteúdo. `isDanger` para o que apaga ou encerra: ícone em `error-bg` e botão de perigo. Esc,
  Cancelar e clique fora fecham, menos enquanto envia.
- **Digite para confirmar (E0.5.4):** `confirmationValue` no `ConfirmationForm`. O botão só habilita com o texto igual, sem
  aparar nem ignorar maiúsculas. As regras do botão estão em `src/lib/confirmation.ts`.
- **Confirmação enviando (E0.5.4):** passe `isLoading` e `error` da mutação. A barra corre na divisa do rodapé, que cresce
  8 px, e Cancelar desabilita. `loadingLabel` troca o rótulo ("Excluindo"); sem ele, o rótulo fica. Na falha, o alerta
  aparece em cima e o botão vira "Tentar de novo". Ao reabrir, o erro antigo não aparece.
- **Foco ao fechar (E0.5.4):** o modal sem `trigger`, aberto por menu ou por dado, devolve o foco a quem o tinha; do item de
  menu, vai ao botão do menu. A tela não precisa fazer nada.
- **Formulário em modal (E0.5.5):** `components/ds/ModalForm`, para todo formulário que abre em modal. Recebe `onSubmit`,
  `error`, `onClose`, `submitLabel`, `isSubmitDisabled` e as props do `Form` do zen. Cancelar e o principal ficam no
  `ModalFooter`, na largura toda no celular: não monte botões no formulário. 16 px entre os campos. Os rótulos e os
  bloqueios de cada estado estão em `src/lib/modal-form.ts`.
- **Formulário enviando (E0.5.5):** dura até o `onSubmit` terminar. A barra corre na divisa do cabeçalho, o `fieldset` trava
  os campos, Cancelar e × desabilitam e o modal não fecha. Salvar vira "Salvando"; rótulo próprio (Participar, Transferir)
  fica, com o indicador. No erro, alerta no topo com a mensagem da API, e o botão vira "Tentar de novo" e recebe o foco. No
  sucesso, quem fecha o modal e mostra o toast é o `onSubmit`.
- **`ModalForm` fora do modal (E0.5.5):** em página ou no segmento salvo pelo filtro, os botões vão para o fim, sem rodapé.
  `ModalFormFields` e `ModalFormButtons` são os pedaços usados na galeria.
- **Segredo mostrado uma vez (E0.5.5):** chave de API: `Alert` de aviso, campo com copiar e "Fechar" no rodapé.
- **Modal de tela cheia (E0.5.6):** `size='full'` em sessão, perfil da sessão, replay, visão expandida, funil e meta
  expandidos, páginas do mapa de calor e seletor de componente do quadro. O × é só o do cabeçalho: o conteúdo não tem o
  dele. Exceção: o player dentro da lista de replays da sessão, em que o × fecha só o player.
- **Modal pela URL (E0.5.6):** `isOpen` vem do parâmetro (`?session=`, `?view=`, `?replay=`) e fechar o tira, sempre com
  `{ scroll: false }`. A sessão no compartilhamento passa por `canViewSharedSession` (`src/lib/share.ts`).
- **Conteúdo que rola por dentro (E0.5.6):** quando só a lista ou a tabela rola, o `bodyClassName` põe `overflow: hidden` no
  corpo e `flex: 1; min-height: 0` no filho. No seletor de componente, as três colunas rolam cada uma por dentro a partir de
  768 px e ficam uma embaixo da outra no celular; é o único de tela cheia com `ModalFooter`.
- **2FA (E0.5.6):** configurar G, códigos de backup M e desativar P, com o erro no `Alert` do `ds`. O exigido e os códigos
  usam `isRequired`: sem ×, e nem Esc nem clique fora fecham. No opcional, Esc, × e clique fora fazem o mesmo que Cancelar.
  No exigido, `onHoldChange` segura o modal até os códigos serem fechados, porque o status recarrega ao voltar à aba.
- **Menu (E0.5.2):** `MenuTrigger` + `Menu` do zen, sem `Popover` em volta (o zen o ignora), com `icon` e `label` no
  `MenuItem`. Painel de 200 a 320 px, raio 10, recuo 4; item de 32 px, raio 6; nome longo quebra linha. Item destrutivo:
  `data-variant='danger'`. O submenu abre a 4 px do painel, com o primeiro item na altura do que o abre.
- **Altura do menu (E0.5.2):** nenhum menu passa do espaço livre da tela, nem com `maxHeight` no `style`. Para um menu mais
  baixo, use `--menu-max-height`, como o de idiomas.
- **Tooltip (E0.5.2):** fundo `fg`, 12 px, raio 6, a 8 px do gatilho, sem seta. Ficam fora da regra o de Jornadas (com
  seta) e o `bg-transparent` (tráfego semanal); o das anotações zera fundo e recuo no CSS Module dele.
- **Popover (E0.5.2):** 320 px, raio 10, recuo 16, a 8 px do gatilho; `className='w-auto'` segue o conteúdo. Não passe
  `sideOffset`: o zen já põe 4 px e o CSS soma os outros 4.
- **Gaveta (E0.5.2):** `MobileMenuButton`, com 288 px ou 85% da tela, raio 18 à direita, título "Menu" e ×. O conteúdo rola
  dentro dela; use `height: 100%`, não `100dvh`.
- **Onde fica (E0.5.2):** menu, tooltip, popover e gaveta têm o visual em `src/app/menus.css`, por cima das peças do zen e
  em `:where()`: perde para CSS Modules e `style`, menos a altura do menu, que usa `!important`.
- **Barras (E0.6.2):** `BarChart`, em todos os gráficos de barras. Raio 4, até 56 px de largura. A série menor fica na
  frente, em accent cheio; a maior fica atrás, a 40%.
- **Eixos (E0.6.2):** grade só horizontal, tracejada 4/4, em `border`; rótulos 12/16 em `fg-subtle`, com 8 px de recuo e
  32 px entre datas.
- **Cabeçalho do gráfico (E0.6.2):** no `Chart`, a legenda à esquerda e `legendActions` à direita; quebra linha no celular.
  Carregando e vazio entram no lugar das barras (`placeholder`), e o cabeçalho fica.
- **Legenda (E0.6.2):** `Legend`, um botão de 28 px por série, com `aria-pressed`. Escondida: texto riscado e ponto a 40%.
  A partir da quarta linha, rola dentro dela. A série escondida é guardada pelo nome, e por isso a troca de tema a mantém.
- **Período anterior (E0.6.2):** `getCompareStyle`: curva suave de 2 px, tracejada 6/4, sem pontos, na cor da série
  (visualizações a 50%). A legenda mostra o traço.
- **Unidade do gráfico (E0.6.2):** `UnitFilter` e `getUnitConfig`: controle segmentado, da menor para a maior; some quando o
  período não tem escolha.
- **Notas no gráfico (E0.6.2):** ponto de 10 px com anel de 2 px em `accent-text`. Mais de uma nota no mesmo ponto vira
  cápsula com a quantidade. A área de toque é de 24 px.
- **Movimento dos gráficos (E0.6.2):** com `prefers-reduced-motion` (`getAnimationOptions`), nenhum gráfico anima, nem no
  hover.
- **Mapa (E0.6.9):** `WorldMap` busca os dados e o `DotMap` desenha: SVG de pontos na projeção Equal Earth, um `<path>` por
  país. Tooltip no mouse e no toque (tocar fora fecha), legenda "Menos / Mais", skeleton, vazio, erro e um resumo para
  leitor de tela. Sem arrastar e sem zoom. Os pontos ficam em `src/lib/world-map-data.ts`, gerado por `pnpm build:map`:
  não edite à mão.
- **Variação com legenda (E0.6.4):** `changeLabel` no `MetricCard`, ou `MetricChange` quando o selo é montado à mão. O texto
  e o "mostra ou não" vêm de `useMetricsComparison`, que segue os números na tela: com os antigos, vale a comparação
  antiga. A legenda some com a barra abaixo de 479 px (até 2 colunas), e não pela janela.
- **Atualizando (E0.6.4):** passe `isFetching` ao `LoadingPanel`. Com dados na tela, ele mantém o conteúdo e mostra a
  `ProgressBar` de 2 px no topo do cartão (`Panel`, `DataGrid`, `MetricsBar`); sem dados, o skeleton. Um cartão montado à
  mão precisa de `position: relative` e do `RefreshCard`. As regras estão em `src/lib/loading-state.ts`.
- **Dado anterior (E0.6.4):** `placeholderData: keepPreviousOf({ websiteId, … })`, nunca o `keepPreviousData` do TanStack em
  métricas e listas. Liste tudo o que diz de quem são os dados: site, tipo da lista, moeda, segmento. Gráfico não guarda:
  período ou filtro novo mostra o skeleton. Em Performance, trocar só a métrica mantém o gráfico (`keepPreviousExcept`).
- **Rótulo do dado anterior (E0.6.4):** o que descreve ou calcula com os números usa `useShownValue(valor,
  isPlaceholderData)`, para não misturar número antigo com rótulo ou total novo.
- **Indicador online (E0.6.4):** `OnlineIndicator` em `src/components/metrics/ActiveUsers.tsx`: cápsula de 24 px, anel que
  pulsa em 2 s e fica parado com `prefers-reduced-motion`. Com `href` é link, com hover em `subtle`.
- **Seletor de período (E0.6.5):** `WebsiteDateFilter`, nos painéis de site, link e pixel. Grupo unido de 36 px: seta,
  calendário, período, fuso e seta. Fora do painel, use o `DateFilter` sem `isGrouped`: campo comum, sem calendário e sem
  fuso. O visual está em `components/input/DateFilter.module.css`.
- **Regras do período (E0.6.5):** fuso, datas, setas e parâmetros da URL são funções de `src/lib/period.ts`. As datas usam o
  fuso da preferência, como os gráficos.
- **Rótulo do período (E0.6.5):** nunca é cortado. Sem espaço, o fuso some e o texto quebra entre as datas. Abaixo de
  768 px, o grupo ocupa a linha toda.
- **Lista de períodos (E0.6.5):** 240 px, a 8 px do grupo. Abaixo de 1024 px, tela toda. Para estilizar a lista aberta de
  um `Select`, use `[role='listbox']`: ela não tem `data-slot='list'`.
- **Comparação e mês (E0.6.5):** `PeriodCompare` ("vs" e select) e `MonthSelect` (mês e ano) usam a mesma lista. Os 184 px
  da comparação são o mínimo: o campo cresce com o idioma.
- **Chip de filtro (E0.6.7):** `components/ds/FilterChip`, usado pela `FilterBar` e pela `PropertyFilterBar`. Cápsula de
  28 px em `accent-subtle`: campo e operador em `fg-muted`, valor em `accent-text`. Sem `value`, o campo é o destaque
  ("Excluir rejeição"). O valor vai até 500 px e é o primeiro a encolher; campo e operador têm teto de 45% e 30% da lista.
  O × tem 20 px, e o toque pega a altura toda do chip.
- **Barra de filtros (E0.6.7):** `FilterChipBar`, sem fundo, com `FilterChipAction` (botão de ícone quiet com dica) à
  direita e, no celular, na linha de baixo. Ao remover um chip, o foco vai para a lista.
- **Limpar filtros (E0.6.7):** `updateParams(clearFilterParams(query))`, de `src/lib/params.ts`, nunca `replaceParams()`:
  tira só os filtros e a página. Período, unidade, comparação e o resto da URL ficam.
- **Rosca (E0.6.3):** `components/charts/PieChart.tsx` recebe os itens em `data`, não os dados do Chart.js. Recorte de 70%
  e 2 px entre as fatias; com uma fatia só, o círculo fecha sem vão. Depois do limite (`MAX_SLICES` = 12;
  `MAX_UTM_SLICES` = 8 no UTM), os itens viram "Outros", em `border-strong`, somados ao `otherTotal` (o que a lista não
  trouxe): `groupSlices`, em `src/lib/slices.ts`, e a soma é igual ao total. A legenda é uma lista com ponto, nome, valor
  e porcentagem, e o clique esconde a fatia.
- **Rosca com lista ao lado (E0.6.3):** no UTM, `BoardUTM`, `BoardEventProperties` e propriedades, a rosca usa
  `showLegend={false}`: a `ListTable` (com `color` por linha) ganha o ponto da cor, de `getSliceColor`, e o valor de
  "Outros" aparece embaixo da rosca.
- **Barras horizontais (E0.6.3):** `components/charts/DistributionBarChart.tsx`, sempre deitado. Barra de 16 px, raio 4 e
  vão de 8, sem grade, com os eixos da E0.6.2 (`TICK_FONT`, `TICK_PADDING` e `BAR_RADIUS`, de `src/lib/charts.ts`). A
  altura vem da quantidade de linhas (`getHorizontalBarsHeight`). O nome ocupa até 40% da largura, com reticências
  (`fitLabel`); o nome inteiro fica no tooltip.
- **Minigráfico (E0.6.3):** `WebsiteSparkline`, 88 × 24, linha de 2 px em `chart-1` e área de 10%; pontos de
  `getSparkline` (`src/lib/sparkline.ts`). Carregando, uma cápsula `subtle`.
- **Tráfego semanal (E0.6.3):** `WeeklyGrid` (`components/metrics/WeeklyTraffic.tsx`), deitada: horas nas colunas, dias
  nas linhas, semana começando no dia do idioma. Célula de 12 px, raio 4 e vão de 4, em 6 níveis de `border` até o
  accent; qualquer visita já sobe um nível (`getWeeklyLevel`, `src/lib/weekly-traffic.ts`). Hover com anel e o
  `ChartTooltipCard`; o teclado chega a todas as células, e a célula sem visita não abre tooltip. Quem manda é a largura
  do cartão: até 415 px, colunas fluidas e vão de 2. O skeleton é o `WeeklySkeleton`, do tamanho da grade. A hora segue
  o formato de 12 ou 24 h do idioma ou da preferência.
- **Calendário (E0.6.6):** `components/ds/Calendar` embrulha o do react-zen e já recebe o idioma do painel (nome do mês,
  dias da semana, primeiro dia e sentido da escrita); "hoje" segue o fuso da preferência. Visual na seção "Calendário"
  de `controls.css`: dia de 36 px com raio 8 (44 px de altura no celular), selecionado em accent, intervalo em
  `accent-subtle` arredondado nas pontas da semana e do mês, hoje com anel, futuros apagados e sem dias de outros meses.
- **Período personalizado (E0.6.6):** `ds/Modal` M com `fillPhone`: título, troca "Apenas um dia / Período", dois meses e
  o resumo com o número de dias, no plural do idioma. No celular, tela toda, um mês e rodapé fixo. Regras em
  `lib/custom-period.ts`; o valor gravado continua `range:início:fim`.
- **Seletor de mês (E0.6.6):** escolher mês ou ano cai sempre no dia 1 do mês escolhido (`changeMonth`, em
  `lib/period.ts`).
- **Modal de filtros (E0.6.8):** `ds/Modal` G com "Excluir rejeição" no cabeçalho (`headerAction`) e, no rodapé,
  Redefinir à esquerda (`ModalFooter start`), Cancelar e Aplicar à direita. No celular, tela cheia (`fillPhone`), e, com
  controle no cabeçalho, o título fica na altura do ×. As abas e os campos de cada tela, e o que o Aplicar põe na URL,
  são funções de `src/lib/filter-editor.ts`.
- **Campos do filtro (E0.6.8):** `components/ds/FilterFields.tsx`. `FilterFields`: coluna de 180 px, grupos em overline,
  itens de 32 px com hover e foco por dentro, que são botões (o teclado também adiciona). `FilterRow`: nome, operador de
  200 px, valor e remover, com rótulo para o leitor de tela e foco devolvido à lista. A forma segue a largura do editor
  (`@container`): abaixo de 560 px entram o "+" e o "Correspondência: …", e operador e valor empilham. `FilterTabs`: as
  abas da L2 no desktop e um Select de largura toda no celular, que some com uma aba só. No desktop cada coluna rola
  sozinha, até 416 px; no celular rola o corpo, e cabeçalho e rodapé ficam parados. As mesmas peças servem ao filtro de
  propriedade e aos formulários de segmento e de coorte. "Salvar segmento" usa o `Modal` do ds.
- **Online agora (E0.6.10, UMR-162):** `OnlineMap` (em `WorldMap.tsx`) põe sobre o `DotMap` neutro um marcador
  `success` no centro de cada país, em três tamanhos: P para 1 pessoa, M para 2 a 4 e G para 5 ou mais.
  - **Marcador:** o halo pulsa só com `prefers-reduced-motion: no-preference`. No hover, no foco ou com o país escolhido,
    o halo fica mais forte e o ponto ganha anel `--zen-fg`.
  - **Balão:** usa o `ChartTooltipCard` e vira para o outro lado depois de 75% da largura.
  - **Legenda:** "1 / 2 a 4 / 5 ou mais".
  - **Painel:** o `OnlinePanel` agrupa os visitantes por cidade ("Cidade · N", com "Desconhecido" quando não há cidade).
    A linha de visitante tem avatar 28, página, "navegador · sistema · aparelho", "há N s/min" e um chevron; aberta,
    mostra a linha do tempo e "Ver sessão". O marcador filtra o país, e "Todos os países" volta. Sem ninguém online,
    aparece "Ninguém online agora".
  - **Abaixo de 400 px:** a linha do tempo esconde a hora e o caminho quebra a palavra.
  - **Galeria:** mapa-online, painel-online, marcador-online, linha-de-visitante-online, evento-na-linha-do-tempo,
    versões no celular e online-ao-vivo; de 96,4% a 99,9% contra a L4.3. A ligação nas telas fica para a E4.3 e a E4.4.
- **Acertos da quinta leva (E0.6.11, UMR-165):**
  - **Idioma dos calendários:** `useCalendarLocale`, de `components/ds/Calendar`, dá a qualquer calendário do zen o
    idioma do painel (nome do mês, dias da semana, primeiro dia, sentido da escrita e os rótulos do leitor de tela);
    regras em `lib/calendar-locale.ts`. O `ds/Calendar` usa; o `DatePicker` das notas recebe pelo `calendarProps`; o
    filtro de propriedade por data espalha no `Calendar`. Limites de data e dias de fora do mês não mudam.
  - **Modal:** o cabeçalho usa lados lógicos (`padding-inline`), e o espaço do × vai junto com ele nos idiomas da
    direita para a esquerda. Na tela cheia com `fillPhone`, o ícone do × fica a 2 px da margem de 16, como na L4.2; o
    botão continua com 32 px de toque.
  - **Nome de coluna com reticências:** `Text truncate` no `label` de uma coluna da `ds/DataTable` encolhe com
    reticências, como nas células; ponha `title` com o nome inteiro. Usado no nome da propriedade de sessão em 375.
  - **Selo da fonte no quadro:** 16 entre o título do componente e o selo; o selo fica numa linha só e quem quebra é o
    título, que guarda ao menos 112 px.
- **Painel de autenticação (E2.1.1, UMR-115):** `components/ds/AuthPanel.tsx` e `AuthPanel.module.css`, com as regras em
  `src/lib/auth-panel.ts`. Fundo `accent-subtle` com recuo de 40 e raio `--ds-radius-panel` (24); marca de 24 × 22 com
  "umami" em heading-l; a frase usa `message.auth-panel-understand` e `message.auth-panel-respect`. As ondas giram e as
  bolinhas correm nas ondas 2, 3 e 4 (2, 3 e 5 bolinhas), só com `@keyframes` em `transform`, e param com movimento
  reduzido. As medidas são frações da largura (`cqw`), e o painel ocupa a altura do pai. Por enquanto só na galeria: a
  ligação no login, no link mágico e no 2FA, escondido abaixo de 1024 px e com a altura da coluna, é da E2.1 (UMR-12).
- **Cabeçalho de página (E0.3.5):** com `inlineActions`, o `PageHeader` põe a ação na linha do título em qualquer
  largura, com o `label` (o "online" do site) acima dele. Vale para o site e para as listas com um botão só. Sem a
  prop, as ações descem para a linha de baixo no celular (Link, Pixel, Quadro e Equipes, que têm mais de uma).
- **Contêiner de página (E1.1.1):** `PageBody` vai até 1.152 px (`--ds-layout-content`), centralizado, com recuo de 16
  (24 a partir de 768). O conteúdo começa 24 abaixo da barra (32 a partir de 1024) e termina com 48. A variante
  `variant="form"` vai até 768 px (`--ds-layout-form`). Cada tela de formulário adota na sua tarefa. Um `PageBody`
  dentro de outro não soma recuos.
- **Cabeçalho de página (E1.1.1):** `PageHeader` com título em heading-xl (24/32 SemiBold, `--ds-text-heading-xl`),
  descrição em `fg-muted` numa linha com reticências, ações à direita a partir de 768 (embaixo no celular), sem borda
  e com 24 até o conteúdo. A API não mudou; só saiu `showBorder`, que ninguém usava.
- **Sidebar (E1.1.2):** `src/components/shell/Sidebar`. Tem 240 px (`--ds-layout-sidebar`) na altura toda, fundo
  `--ds-sidebar`, borda à direita e recuo de 16, com 24 entre o topo, a lista e o rodapé. A lista rola por dentro.
  Recolhida, tem 64 px (`--ds-layout-sidebar-collapsed`), mostra só ícones com tooltip e não é lembrada. Os itens de
  cada contexto vêm de funções puras em `shell/nav.tsx`, nunca de listas soltas no componente.
- **Item de navegação (E1.1.2):** `NavItem`, com 36 de altura, recuo de 12, 12 entre o ícone de 16 e o rótulo, e raio
  8. No padrão, o texto é body em `fg-muted`. No hover, o fundo é `subtle` e o texto `fg`. Ativo, marcado por
  `aria-current="page"` (nunca por classe), o fundo é `accent-subtle` e o texto `accent-text` em SemiBold. Recolhido,
  o item tem 40 × 36. O selo "nuvem" vem depois do rótulo, no mesmo estilo.
- **Cabeçalho de grupo (E1.1.2/E1.1.3):** `NavSection`, em overline `fg-subtle` com 28 de altura e recuo de 12 e 8.
  Com `onToggle`, o cabeçalho é um botão (`aria-expanded`) com chevron: para baixo quando aberto, para a direita quando
  fechado. No hover, vai para `fg-muted`. Na sidebar recolhida, uma divisória de 24 × 1 toma o lugar do cabeçalho.
- **Barra superior (E1.1.4):** `TopBar`, com 56 px (`--ds-layout-topbar`), presa no topo, fundo canvas opaco e borda
  embaixo, sem degradê. O recuo é de 8/16 no celular, 16/24 em 768 e 24 a partir de 1024.
- **Segmento do breadcrumb (E1.1.4):** tem 32 px, recuo de 8, 8 entre os elementos e raio 6 (`--radius-md`). No
  padrão, o texto é body `fg-muted` e o chevron `fg-subtle`. No hover, o fundo é `subtle` e o texto `fg`. O segmento
  atual (`.current`) é heading-s em `fg`, sem link. Os nomes param em 240 com reticências. O separador "/" é body
  `fg-subtle`. Os seletores reaproveitados (`TeamsButton`, `WebsiteSelect` e os outros) recebem o visual pela classe
  `segment` no `buttonProps`. Como eles forçam `gap: 0` em linha, o vão vai no `style`.
- **Gaveta (E1.1.5):** `MobileDrawer`, abaixo de 1024. O ☰ da barra abre a mesma `Sidebar` em 288 px
  (`--ds-layout-drawer`) pela esquerda, sem raio, com o time e a entidade empilhados no topo e uma divisória embaixo
  deles. A gaveta fecha com Esc, no fundo, no ✕ e ao trocar de rota. Em 768, a barra mostra o breadcrumb inteiro;
  abaixo disso, só o último nível.
- **Skip link (E1.1.4):** "Pular para o conteúdo" é o primeiro foco da página e leva ao conteúdo
  (`#main-content`) sem mexer na URL.
- **Moldura de autenticação (E2.1, UMR-12, PRs 105 e 108):** `src/app/login/AuthLayout.tsx` e `.module.css`, usados
  pelo `LoginPageWrapper` (login, link mágico e 2FA).
  - A partir de 1024 px, a tela se divide em duas metades com 16 px entre elas: o `AuthPanel` animado à esquerda e o
    formulário de 360 px à direita, sem cartão, sobre `surface`.
  - No tablet, a marca fica acima de um cartão de 400 px com recuo de 32. No celular, o cartão tem 16 de margem, recuo
    de 24, controles de 44 px e `100dvh` com rolagem.
  - Peças: `AuthHeader` (ícone de 40 px em círculo `accent-subtle`, título e descrição; `focusOnMount` leva o foco ao
    título), `AuthStack` (24), `AuthNote` (body-s) e `AuthActions` (8).
  - Token novo: `--ds-radius-auth-card` (16). A borda fica dentro do recuo, como no quadro.
  - Erros usam o `Alert` do DS com `role="alert"`. Ícone novo `Mail` no stub.
  - A suíte `magic-link` do `visual-compare` compara com a L6 em escala 2 (menor nota 99,82%). O layout antigo
    `design/umi-4-magic-link/` foi apagado.
- **Componentes das Conexões (UMI-56, quadro "L12 · Componentes de conexões"):**
  - **`CopyableValue`** (`src/components/ds/CopyableValue.tsx`): `label?`, `value`, `displayValue?`, `className?`.
    Valor em mono 12/16 numa linha, com reticências, numa caixa de 36 px com borda e o raio dos campos, e o
    `CopyButton` (`icon-xs`, `tone="success"`) à direita. Abaixo de 768 px, o valor quebra (`overflow-wrap: anywhere`,
    linhas de 20 px) e aparece inteiro. Com `label`, a caixa é um `role="group"` nomeado pelo rótulo. O `displayValue`
    não serve para esconder um valor que só aparece uma vez.
  - **`ConnectionStep`** (`src/components/ds/ConnectionStep.tsx`): `number`, `title`, `description?`, `children?`,
    `headingLevel?` (UMI-34), `className?`. Número num círculo de 24 em `accent-subtle` (`accent-text`), 12 até o texto,
    título 14/20 seminegrito centrado no círculo, descrição 13/18 em `fg-muted` e o conteúdo do passo embaixo, alinhado
    com o título.
  - **`CopyButton`** (`src/components/common/CopyButton.tsx`): `tone?: 'neutral' | 'success'` (padrão `neutral`); com
    `success`, o check do "copiado" fica em `--zen-status-success`. O `CodeBlock` recebe o botão por `action`.
  - **`PageHeader`:** `wrapDescription` (descrição inteira em body, quebrando a linha; UMI-36), descrição como
    `ReactNode` e visível também com `inlineActions` (UMI-34). **`LinkButton`:** prop `rel` (UMI-34).
  - Galeria em `src/app/galeria/conexoes.tsx`; blocos `valor-copiavel`, `bloco-de-codigo` e `passo-de-conexao` no
    `COMPONENTS` do `visual-compare.mjs` (97,4% a 99%).
  - Fica para depois: o `Step` do `TwoFactorSetupModal` não virou `ConnectionStep`, e o `CopyButton` não anuncia o
    "copiado" ao leitor de tela.
- **Galeria:** `http://localhost:3000/galeria`, com os componentes em todos os estados, na mesma grade dos quadros da L1
  (era da E0.7, foi adiantada). O arquivo é `src/app/galeria/page.dev.tsx`, e a extensão `dev.tsx` só é rota no
  `next dev` (`src/lib/page-extensions.ts`): a galeria não existe no build de produção.
- **Comparação:** `node scripts/visual-compare.mjs --suite componentes` confere a galeria com os quadros, nos dois
  temas. O resultado mostra também o pior componente de cada quadro, porque o fundo vazio esconde a diferença de um só.
- **Testes:** `src/app/controls.test.ts` lê o CSS e cobra a especificidade zero, os tokens e os estados.

## Teste de padrões (E0.7.1)

`src/test/design-patterns.scan.test.ts` roda no `pnpm test`. As regras estão em `src/test/design-patterns.ts`, com casos de exemplo em `design-patterns.test.ts`.

**O que ele varre:**
- `src/components/ds` e `src/app/galeria`;
- `src/app/controls.css`, `feedback.css`, `menus.css` e `modals.css`;
- as pastas de `REDESIGNED_SCREENS`.

Ficam fora `theme.css` (onde os tokens nascem), `global.css` (do upstream) e os `*.test.ts(x)`.

**O que faz o teste falhar:**
- **Cor solta:** hex, `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()` e `oklch()`, em CSS e TS/TSX. Cor só por token.
- **Medida em `style`:** número ou medida literal (`12`, `'12px'`, `'1rem'`) em `style={{}}`.
  - Passam o `0`, os valores calculados (variável, `calc(var(...))`, template com `${}`) e as propriedades sem unidade (`flex`, `opacity`, `zIndex`, `lineHeight` etc.).
  - Props de componente fora de `style` (como `height="240px"` de gráfico) não entram.
- **Diálogo nativo:** `confirm`, `alert` e `prompt` do navegador. Use `ds/Confirmation` e os toasts.
- **px fora da escala** (só nos CSS): a escala é 2/4/8/12/16/24/32/40/48/64.
  - Ficam livres 0, 0,5 e 1 px (fios), 999 px (pílula) e os pontos de quebra de `@media`, `@container` e `@supports`.
  - Nos números negativos vale o valor absoluto.

**Exceções:**
- Ficam em `EXCEPTIONS`, cada uma com arquivo, regra, texto e motivo.
- Cada exceção vale para **uma** ocorrência: duas iguais no mesmo arquivo pedem duas entradas.
- A lista só encolhe. Um teste falha quando uma exceção não acha mais nada, e nenhuma entrada nova entra sem o dono aprovar.
- A única hoje é o halo de foco de 3 px em `controls.css` (o quadro da L1).

**Telas redesenhadas:** `REDESIGNED_SCREENS` só cresce; hoje tem `src/components/shell` (E1.1) e `src/app/login` (E2.1). Cada tarefa `E*` que entrega uma tela acrescenta a pasta dela no mesmo PR.

**Limites conhecidos** (só deixam passar, nunca falham à toa):
- número dentro de ternário em `style` (`open ? 240 : 0`) ou objeto de `style` vindo de variável;
- `//` em texto de JSX apaga o resto da linha para a busca;
- um id de CSS só com letras de hex (`#add`) daria falso positivo; hoje não há nenhum.

## O que fecha a E0

- **E0.1 a E0.6 prontas.** A galeria (`/galeria`, só no `next dev`) cobre os 13 componentes de `src/components/ds` em 21 seções, cada um comparado com o quadro (95% ou mais, claro e escuro).
- **Teste de padrões** no `pnpm test` (E0.7.1, PR #104).
- **Regras de layout** aprovadas na L5.1 (`design/l5-shell/README.md`). A largura de 1152 px e o `PageContainer`/`PageHeader` são da E1.1 (UMR-8).
- **Aprovação final:** PNGs da galeria em 1440 px, claro e escuro, enviados ao Adriano em 2026-12-15; a aprovação é a E0.7.2 (UMR-170).
