# Sentinel · design system e regras de layout (spec para reuso no Umami / react-zen)

Fonte: `/Users/adrianosouzacosta/Documents/Projects/SentinelLab/packages/dashboard` (Vue 3.5 + Tailwind **4** com `@theme` em CSS, `class-variance-authority` + `tailwind-merge`).
Caminhos abaixo são relativos a `packages/dashboard/src/` salvo indicação. "Default Tailwind v4" = valor que vem da escala padrão do Tailwind (não foi customizado pelo Sentinel); convertido para px aqui.
Marcações: **[fato]** lido no código/doc · **[palpite]** inferência minha.

Princípios declarados (`docs/plano-redesign-painel.md` §2, §4):
- Ferramenta de observabilidade: **densa, legível, escura por padrão, com tema claro completo**.
- Destaque **violeta/índigo** para ações e navegação ativa.
- Níveis (fatal/error/warning/info/debug) sempre com o **mesmo par de cores** em badge, linha e gráfico.
- **Toda** cor/tipografia/espaçamento sai de tokens; telas só compõem componentes `Ui*`/`App*`. Um teste (`__tests__/design-system.test.ts`) quebra o build se uma view usar paleta crua (`gray-500`), hex, `<svg>` inline (exceto `data-chart`), `fixed inset-0`, `confirm(`/`alert(`. A paleta padrão do Tailwind é desligada (`--color-*: initial`).
- Interface (copy) em **inglês**.

---

## 1. Fundações

### 1.1 Cores — `style.css` (`:root` = claro, `[data-theme="dark"]` = escuro)

Prefixo das variáveis cruas: `--sn-*`; expostas ao Tailwind como `--color-*` (`bg-surface`, `text-fg-muted`…). Origem no Figma: coleção de variáveis **"Sentinel · Cores"**, modos Escuro/Claro, nomes 1:1 (Figma `bg/surface` → `--sn-surface`).

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| canvas | `#f6f7f9` | `#0b0d12` | fundo da página, fundo de inputs/código |
| surface | `#ffffff` | `#12151c` | cartões, tabelas |
| raised | `#ffffff` | `#181c25` | diálogos, menus, toasts, hover de linha, cabeçalho de tabela, botão secondary |
| subtle | `#eef0f4` | `#1e2330` | hover de nav/ghost, item ativo, skeleton, tag neutra, trilho |
| sidebar | `#fbfbfc` | `#0e1016` | barra lateral e painel de marca do login |
| border | `#e3e6ec` | `#262b38` | bordas padrão (aplicada como `border-color` default global) |
| border-strong | `#cdd2db` | `#343b4c` | inputs, botão secondary, overlays, switch off |
| fg | `#12151c` | `#e6e8ee` | texto principal |
| fg-muted | `#5b6375` | `#9aa1b2` | texto secundário, subtítulos |
| fg-subtle | `#646c7e` | `#868ea1` | metadados, placeholders, ícones inativos, overline |
| accent | `#5b4ce6` | `#6a59ee` | botão primary, foco, barra do gráfico, aba ativa |
| accent-hover | `#4c3ed6` | `#5e4de6` | hover do primary, barra ativa do gráfico |
| accent-subtle | `#eceafd` | `#221f3d` | fundo de seleção, chip ativo, avatar, atalho Connect, barra de lote |
| accent-fg | `#ffffff` | `#ffffff` | texto sobre accent |
| accent-text | `#4c3ed6` | `#a99ffa` | links, ícone do item ativo, texto sobre accent-subtle |
| fatal / fatal-bg | `#b8155f` / `#fce7f1` | `#f0509a` / `#3a1528` | nível fatal (rosa) |
| error / error-bg | `#b42318` / `#fde8e8` | `#f2555a` / `#3a1618` | nível error, erros, danger |
| warning / warning-bg | `#8a5a00` / `#fdf2dc` | `#f5a524` / `#3a2a0e` | nível warning, snoozed, atenção |
| info / info-bg | `#175cd3` / `#e5effd` | `#4c9aff` / `#10264a` | nível info, "pending" |
| debug / debug-bg | `#565e70` / `#eef0f4` | `#8b93a5` / `#23272f` | nível debug, "ignored" |
| success / success-bg | `#0e7a43` / `#e2f6ec` | `#34c77b` / `#10301f` | resolved, connected, "Copied" |
| backdrop | `rgb(3 5 10 / .45)` | `rgb(3 5 10 / .65)` | `dialog::backdrop` |
| shadow-overlay | `0 16px 48px rgb(15 18 28 / .18)` | `0 16px 48px rgb(0 0 0 / .5)` | única sombra própria (diálogo, menu, toast, tooltip, gaveta) |

Também existe `--color-white: #fff` (bolinha do switch). Não há primitivas/escala numérica: **só tokens semânticos** [fato]. Opacidades derivadas usadas: `accent/25` (anel de foco de input), `accent/40` (anel de foco de linha/gráfico), `accent/50` e `accent/60` (borda hover de cartão-link), `accent/20` (hover do × do chip), `canvas/90` (top bar translúcida), `subtle/60`.

Contraste: `__tests__/design-tokens.test.ts` garante **WCAG AA ≥ 4.5:1** nos pares fg/canvas, fg/surface, fg-muted/surface|raised, fg-subtle/canvas|surface|raised|sidebar, accent-fg/accent|accent-hover, accent-text/accent-subtle|surface e cada nível sobre seu `-bg`, nos dois temas.

Tema: `[data-theme]` no `<html>`, aplicado antes da pintura por `public/theme-init.js` (arquivo externo por causa da CSP); padrão = sistema (`prefers-color-scheme`), escolha em `localStorage['sentinel-theme']` (`composables/useTheme.ts`); `color-scheme: light|dark` declarado por tema. Alternador: menu do usuário (System / Light / Dark com check).

### 1.2 Tipografia — `style.css` `@theme`
- Famílias: `--font-sans: "Inter Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`; `--font-mono: "JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace`. Servidas localmente via `@fontsource-variable/inter` e `@fontsource-variable/jetbrains-mono` (CSP `font-src 'self'`).
- `html { font-feature-settings: "cv11", "ss01" }`; `body` antialiased; `code, kbd, samp, pre` usam mono; `td, th, [data-numeric]` usam `font-variant-numeric: tabular-nums`.
- Mono para IDs, slugs, culprit, stack frames, valores de tag, DSN, versões.

| Estilo (classe `text-*`) | Tamanho | Line-height | Peso | Letter-spacing | Uso |
|---|---|---|---|---|---|
| overline | 11px (0.6875rem) | 16px | 600 | 0.05em (+ `uppercase` na classe) | rótulos de seção da nav, cabeçalho de tabela, título de menu |
| caption | 12px | 16px | (400) | — | metadados, help/erro de campo, badges, botão sm |
| body-s | 13px | 18px | (400) | — | **texto padrão da UI**: nav, botões md, inputs, células |
| body | 14px | 20px | (400) | — | título da issue na linha, parágrafos de marca |
| heading-s | 14px | 20px | 600 | — | título de cartão, logo "Sentinel" |
| heading-m | 16px | 24px | 600 | — | título de diálogo, empty state, números do resumo da issue |
| heading-l | 20px | 28px | 600 | -0.01em | `h1` de página |
| display | 28px | 34px | 600 | -0.015em | frase do painel de login |
| metric | 28px | 32px | 600 | -0.02em | número grande do `AppStat` |

Pesos extras via utilitário: `font-medium` (500) em labels, botões, nav, valores; `font-semibold` (600) nos `th`.

### 1.3 Espaçamento (default Tailwind v4: 1 unidade = 4px) [fato: não customizado]
Valores recorrentes: gap 2/6/8/10/12/16/20/24px (`gap-0.5…gap-6`); padding de cartão `px-4` (16px) e `py-2.5…py-4`; diálogo `px-5` (20px); empty state `px-6 py-10`; página `p-4`/`sm:p-6`. Espaço vertical entre blocos de uma página: **`gap-5` (20px)** (Issues, Overview, IssueDetail, Settings de projeto); `gap-6` (24px) em Settings/Connect.

### 1.4 Raios
| Raio | Valor | Onde |
|---|---|---|
| `rounded-sm`/`rounded` | 4px | tag neutra, foco de link de linha |
| `rounded-md` | 6px | botão sm, item de nav, item de menu, badge de nível, tooltip, botões-ícone de fechar |
| `rounded-[7px]` | 7px | logo "S" 26px da sidebar |
| `rounded-lg` | 8px | botão md, input, select, alert, code, project switcher, segmented |
| `rounded-[10px]` | 10px | **cartões** (`UiCard`, `AppStat`, `AppProjectCard`, grids `<dl>` de números), menu, toast |
| `rounded-xl` | 12px | diálogo no desktop |
| `rounded-t-2xl` | 16px | diálogo como bottom sheet (<640px) |
| `rounded-full` | — | status pill, chip accent, avatar, switch, skeleton, meter, ícone do empty state |

### 1.5 Sombras / elevação
Plana por padrão: superfícies separadas por **cor de camada + borda 1px**, não por sombra. Camadas: canvas → surface → raised. Sombras: `shadow-overlay` (ver 1.1) para tudo que flutua; `shadow-xs` (default v4: `0 1px 2px 0 rgb(0 0 0/.05)`) na opção ativa do segmented e na barra de ações rápidas da linha; `shadow-sm` na bolinha do switch.

### 1.6 Bordas
1px sempre. Default global `border-color: var(--color-border)` (`style.css` `@layer base`). `border-strong` em controles interativos e overlays. Cartão "danger" usa `border-level-error`. Divisores internos: `border-b border-border`, `divide-y divide-border`.

### 1.7 Z-index [fato, valores espalhados]
tooltip do gráfico `z-10` · barra de ações em lote `z-20` · top bar e barra de ações fixa da issue (celular) `z-30` · menu (teleport) e skip link `z-50` · toaster `z-[60]`. Diálogos e gaveta usam a **top layer** nativa do `<dialog>` (sem z-index).

### 1.8 Movimento
- Padrão: `transition-colors` (default v4: 150ms, `cubic-bezier(0.4,0,0.2,1)`) em hovers.
- Menu: entra `opacity-0 translate-y-1` → 100ms `ease-out`; sai 75ms `ease-in` (`UiMenu.vue`).
- Toast: entra `translate-y-2 opacity-0`, 150ms ease-out; sai 150ms ease-in (`UiToaster.vue`).
- Plano: "transições de 150 ms em modais, menus e gaveta". Diálogo/gaveta **não** têm animação no código [fato].
- Skeleton: `--animate-pulse-soft: pulse-soft 1.6s ease-in-out infinite` (opacidade 1 → 0.45).
- `prefers-reduced-motion: reduce` zera animações/transições com `!important` e `scroll-behavior: auto`.
- Spinner: `LoaderCircle` + `animate-spin`. Chevron de frame expandido: `rotate-90` com `transition-transform`.

### 1.9 Ícones
`lucide-vue-next` (no React: `lucide-react`). Tamanhos: **16px** padrão (nav, botão md, input, alert), 14px (botão sm, chips, copy, chevron do breadcrumb), 15px (itens de menu), 18px (toast), 20px (botão de menu mobile, ícone do empty state), 12px (status, ×). Sempre `aria-hidden="true"`. Ícones usados: LayoutDashboard, Bug, Package, Filter, Plug, Settings, Users, Folder, ShieldCheck, History, FolderKanban, ChevronsUpDown, ChevronRight, ChevronDown, Menu, X, Check, Copy, CircleAlert, CircleCheck, TriangleAlert, Activity (info/empty padrão), Clock, Eye, EyeOff, GitMerge, Trash2, SlidersHorizontal, ArrowUpRight, ExternalLink, LoaderCircle, UserRound, KeyRound, Sparkles, Monitor, Sun, Moon, LogOut, Fingerprint, FileJson.

---

## 2. Layout

### 2.1 App shell — `views/Layout.vue`, `components/app/AppSidebar.vue`, `AppTopBar.vue`
- Raiz: `flex min-h-dvh bg-canvas text-fg`.
- **Sidebar desktop (≥1024px / `lg`)**: `sticky top-0 h-dvh w-60` = **240px** fixa, `border-r`, `bg-sidebar`, `px-3 pt-4 pb-3`, coluna com `gap-5`.
- **Abaixo de 1024px**: sidebar some e vira **gaveta** (`UiDrawer`, `<dialog>` à esquerda, largura **288px**, `max-w-[85vw]`, `h-dvh`, `shadow-overlay`), aberta pelo botão hambúrguer da top bar; fecha com Esc, clique no fundo ou ao navegar. Obs.: o plano previa trilho de ícones de 64px no tablet (768–1023), **não implementado** — tablet também usa gaveta [fato].
- Não existe estado "recolhido" no desktop [fato].
- **Top bar**: `sticky top-0 z-30 h-14` (**56px**), `border-b`, `bg-canvas/90 backdrop-blur`, `px-3 sm:px-6`; contém botão menu 40×40 (`lg:hidden`), breadcrumb e slot `actions`.
- **Conteúdo**: `<main id="main" tabindex="-1" class="p-4 sm:p-6">` → wrapper **`mx-auto w-full max-w-6xl`** = **1152px máx., centralizado** (comentário: "Figma: 1152px at 1440"). Páginas mais estreitas centralizam dentro dele com seu próprio `mx-auto max-w-*`:
  - `max-w-3xl` (768px): Settings, ApiTokens, ProjectFilters, ProjectIntegration (este com `lg:mx-0`, alinhado à esquerda), AdminSettings (sem mx-auto).
  - `max-w-[960px]`: ProjectSettings.
  - `max-w-5xl` (1024px): Connect.
  - Listas/Overview/Issues/IssueDetail usam a largura total de 1152px.
- Padding da página: **16px** (<640px) e **24px** (≥640px). Top bar acompanha: 12px / 24px.
- Título da aba do navegador: `"<página> · <projeto> · Sentinel"` (dedup).

### 2.2 Sidebar (conteúdo, de cima para baixo)
1. Logo: quadrado 26px `rounded-[7px] bg-accent` com "S" (`text-heading-s text-accent-fg`) + "Sentinel" `text-heading-s`.
2. **Troca de projeto** (`UiMenu` stretch, 216px mín.): botão `rounded-lg border bg-raised p-2`, hover `border-border-strong`; avatar 24px `rounded-md bg-level-info-bg text-level-info` com inicial; nome `body-s medium` + plataforma `caption fg-subtle`; ícone ChevronsUpDown. Último item "All projects" com separador.
3. **Atalho fixo "Connect · SDKs & MCP for AI agents"**: `rounded-lg bg-accent-subtle px-2.5 py-2`, borda transparente → hover `accent/50`, ativo `border-accent`; ícone Plug em `accent-text`.
4. `<nav aria-label="Main">` rolável, seções com `<h2>` **overline uppercase fg-subtle** (`mb-1.5 px-1`): "Project" (Overview, Issues, Releases, Filters, Integrations, Settings), ou "Projects" (lista) quando fora de projeto, e "Administration" (Users, Projects, Settings, Audit) só para admins.
   - **NavItem**: `h-8` (32px) `rounded-md px-2.5 gap-2.5 text-body-s font-medium`; inativo `text-fg-muted`, hover `bg-subtle text-fg`; **ativo `bg-subtle text-fg` + ícone `text-accent-text`** e `aria-current="page"`. Ícone inativo `text-fg-subtle`. Espaço entre itens 2px.
5. Rodapé `border-t pt-2`: **menu do usuário** (avatar 28px + nome + e-mail + ChevronsUpDown), abre **para cima**, 256px: cabeçalho (nome, e-mail, "role · signed in with passkey|password"), Account settings, Security & passkeys, API tokens, Connect an AI agent (MCP), seção "Theme" (System/Light/Dark com check), e **Sign out em vermelho** separado no fim.

### 2.3 Breadcrumb — `AppTopBar.vue`
`<nav aria-label="Breadcrumb"><ol>` `text-body-s font-medium gap-1.5`, separador ChevronRight 14px `fg-subtle`; links `fg-subtle` hover `fg`; último item `text-fg` com `aria-current="page"`. **No celular (<640px) só o último crumb aparece.** Padrões: `Projeto › Issues › Issue`, `Administration › Users`, `Account › Settings`, `Sentinel › Projects`.

### 2.4 Cabeçalho de página — `components/app/AppPageHeader.vue`
`<header class="flex flex-wrap items-center gap-3">`: `h1` `text-heading-l text-fg` + subtítulo opcional `mt-1 text-body-s text-fg-muted`; slot `actions` à direita (`flex gap-2 shrink-0`), quebra para baixo em tela estreita. Ex.: "Issues" / "Errors grouped by fingerprint, most recent first"; Overview com ação "View issues" (botão secondary com ArrowUpRight). Página de detalhe (IssueDetail) usa header próprio: linha de badges/tags acima, `h1 heading-l` com o tipo colorido pelo nível, culprit em mono `body-s fg-subtle`, ações à direita.

### 2.5 Sub-navegação
- **Abas** (`UiTabs`) para filtros de status e abas de página (Issues: status; Connect: SDKs/MCP). Ficam logo abaixo do page header.
- **Seções de página longa** (`AppSectionNav`, Figma `App/Subnav`): em ≥1024px, grid `lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8`, nav **sticky `top-20`** (80px, abaixo da top bar) à esquerda; some abaixo de 1024px (`max-lg:hidden`). Item `rounded-md px-3 py-1.5 text-body-s`; ativo `bg-subtle font-medium text-fg`, `aria-current="location"`; item `danger` em `text-level-error` (ex.: "Danger zone"). Scroll suave até a seção e foco no `h2`; destaque via IntersectionObserver (`rootMargin: -10% 0 -70% 0`). Seções-alvo com `scroll-mt-20`.
- Navegação do projeto fica **na sidebar**, não em abas.

### 2.6 Breakpoints (default Tailwind v4)
`sm` 640px · `md` 768px · `lg` 1024px. Uso: `sm` = celular→desktop para paddings, tabela/cartão, bottom sheet, breadcrumb; `md` = filtros inline vs botão "Filters (n)"; `lg` = sidebar fixa, colunas laterais, section nav. Telas verificadas em **375, 768 e 1440px**.

### 2.7 Grids recorrentes
- Cartões de projeto: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`.
- Métricas (Overview): `grid grid-cols-2 gap-4 lg:grid-cols-4`.
- Integrações: `md:grid-cols-3`, cartões com mesma altura (`items-stretch`).
- Detalhe com coluna lateral: `grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]` (coluna direita 340px; desce para baixo no celular).
- Faixa de números: `<dl class="grid grid-cols-2 sm:grid-cols-4 rounded-[10px] border bg-surface">`, células `px-4 py-3` com `dt caption fg-subtle` / `dd heading-m`, divisores internos `border-r`/`border-b`.
- Formulários em 2 colunas: `grid gap-4 sm:grid-cols-2`.

### 2.8 Celular
- Gaveta para nav; padding 16px; só último crumb.
- **Tabelas viram cartões empilhados** (continuam `<table>`; `thead` vira `sr-only`, `tr` vira `flex`, colunas secundárias somem e os números vão para uma linha `caption` abaixo do título).
- Filtros atrás de botão `Filters (2)` que abre `UiDialog` (bottom sheet) com rodapé "Reset" + "Show issues".
- Ações em lote viram barra **fixa no rodapé**; ações da issue (Resolve/Ignore/Snooze) também (`fixed bottom-0 z-30 bg-raised border-t`, padding com `env(safe-area-inset-bottom)`); conteúdo ganha `pb-20/pb-24` para não ficar escondido.
- Diálogos viram **bottom sheet** (<640px) com alça 36×4px.
- Toasts no topo. Alvos de toque ≥ 40×40px; nada depende de hover (ações rápidas da linha ficam sempre visíveis no celular).
- Gráfico mantém proporção e esconde rótulos alternados do eixo X.

---

## 3. Componentes (`components/ui/*`, `components/app/*`)

**Botão — `ui/UiButton.vue`** (cva). Base: `inline-flex gap-1.5 font-medium whitespace-nowrap transition-colors`; disabled/aria-disabled `opacity-50 pointer-events-none`.
| variant | classes |
|---|---|
| primary | `bg-accent text-accent-fg` → hover `bg-accent-hover` |
| secondary (**padrão**) | `border border-border-strong bg-raised text-fg` → hover `bg-subtle` |
| ghost | `text-fg-muted` → hover `bg-subtle text-fg` |
| danger | `bg-level-error-bg text-level-error` → hover `bg-level-error text-accent-fg` (tonal, enche no hover) |
| size | md `h-9 (36px) rounded-lg px-3.5 text-body-s` · sm `h-7 (28px) rounded-md px-2.5 text-caption` · icon `36×36 rounded-lg` · icon-sm `28×28 rounded-md` |
Props: `icon` (ícone à esquerda, 16px md / 14px sm), `loading` (troca ícone por `LoaderCircle` girando, `aria-busy`, desabilita), `to` (vira link). Regras: um primary por região; primário **à direita** em rodapés; label = verbo ("Delete 2 issues", "Verify & save").

**Input — `ui/UiInput.vue`**: `h-9 rounded-lg border-border-strong bg-canvas px-3 text-body-s`, placeholder `fg-subtle`; hover `border-fg-subtle`; **focus `border-accent` + `ring-3 ring-accent/25`** (anel de 3px); disabled `opacity-60 cursor-not-allowed`; inválido (`aria-invalid`) `border-level-error` + anel `level-error/25`. Ícone à esquerda opcional (16px, `pl-9`). `multiline` → textarea `min-h-[72px] py-2 leading-relaxed`.

**Select — `ui/UiSelect.vue`**: `<select>` nativo com `appearance-none`, mesmos tokens do input, `pr-9`, ChevronDown 16px à direita.

**FormField — `ui/UiFormField.vue`**: coluna `gap-1.5`; `label body-s medium fg` (+ `*` vermelho `aria-hidden` se required); controle; abaixo **erro** (`caption text-level-error` + CircleAlert 14px, `role="alert"`) **ou** help (`caption fg-subtle`). Liga `aria-describedby` e `invalid` no controle.

**Checkbox — `ui/UiCheckbox.vue`**: nativo 16px, `accent-color: accent`, suporte a `indeterminate`. **Switch — `ui/UiSwitch.vue`**: `button role="switch"`, 32×18px, on `bg-accent` / off `bg-border-strong`, bolinha 14px branca. Para configurações que valem na hora. **Segmented — `ui/UiSegmented.vue`**: `radiogroup` `rounded-lg bg-subtle p-0.5`, opção `rounded-md px-2.5 py-1 caption medium`, ativa `bg-raised text-fg shadow-xs`; setas navegam.

**Badges** — `ui/UiBadge.vue`:
- `level`: `h-5 rounded-md pl-1.5 pr-2 caption medium` + **bolinha 6px `bg-current`** + nome; cores `level-X-bg / level-X`.
- `status`: pill `h-[22px] rounded-full px-2 caption medium`: unresolved = accent-subtle/accent-text; resolved = success; ignored = debug; snoozed = warning.
- `ui/UiStatus.vue` (conexão): pill 22px com ícone 12px: connected (success, Check), pending "Setup incomplete" (info, Clock), attention "Needs attention" (warning, CircleAlert), off "Not connected" (subtle/fg-muted, bolinha).
- `ui/UiTag.vue`: neutral = `h-5 rounded bg-subtle px-1.5 font-mono caption fg-muted` (plataforma, env, `tag:value`); accent = chip de filtro ativo `h-6 rounded-full bg-accent-subtle accent-text` com × 20px.
- `ui/UiAvatar.vue`: círculo `bg-accent-subtle text-accent-text`, 28px (md) / 24px (sm), inicial.

**Card — `ui/UiCard.vue`**: `<section>` `rounded-[10px] border bg-surface overflow-hidden`; header opcional `min-h-11 (44px) px-4 py-2.5 border-b` com título `heading-s` (h2/h3, ligado por `aria-labelledby`), `meta` `caption fg-subtle` à direita e slot `actions`; `padded` → corpo `p-4`. `tone="danger"` → borda e título `level-error`. Listas/tabelas ficam encostadas na borda do cartão (sem padding).

**Stat — `app/AppStat.vue`**: cartão `p-4 gap-2 rounded-[10px]`; label `body-s medium fg-muted`, valor `text-metric` tabular, hint `caption fg-subtle`. Se for link: hover `border-accent/60 bg-raised` + ArrowUpRight que fica `accent-text`.

**ProjectCard — `app/AppProjectCard.vue`**: link-cartão `p-5 gap-4`; quadrado 36px `rounded-lg` com inicial e **tom estável derivado do hash do slug** (info, warning, success, fatal, accent); nome `heading-s` (hover `accent-text`), slug mono caption, tag de plataforma; rodapé `border-t pt-3 caption` "Created <data>".

**Tabelas** (padrão em `views/Issues.vue`, `Releases.vue`, `ReleaseDetail.vue`; não há `UiTable`): dentro de `UiCard`; `<table class="w-full border-collapse text-left sm:table-fixed">` + `<caption class="sr-only">`; **cabeçalho** `bg-raised border-b text-overline uppercase fg-subtle`, `th` `py-2 font-semibold`, colunas numéricas `text-right` com larguras fixas (`w-20…w-36`); linha `border-b last:border-b-0 hover:bg-raised`, células `py-3/py-3.5 px-4`, números `body-s` tabular (contagem `font-medium fg`, tempo `fg-subtle`); linha selecionada `bg-accent-subtle`. Título da linha: badge de nível + tipo `body medium fg` + mensagem `body fg-muted truncate`; segunda linha `caption fg-subtle` com culprit mono · "first seen 3h ago". Link cobre a célula com foco `ring-3 ring-accent/40`. **Ações rápidas** (Resolve/Ignore/Reopen, ghost sm) aparecem no hover/foco num grupo flutuante `top-2 right-2 rounded-lg border bg-surface p-0.5 shadow-xs`. **Barra de lote**: `bg-accent-subtle px-4 py-2`, sticky `top-14` sob a top bar, checkbox "selecionar todos" (indeterminate), contador `aria-live`, botões sm, Delete danger, "Clear" ghost. Paginação: "Showing N" + botão sm "Load More".

**Description list — `ui/UiDescriptionList.vue`**: `<dl>`; `rows` = `dt w-24 body-s fg-subtle` + `dd body-s fg truncate`; `grid` = `grid-cols-1 sm:2 lg:3`, `dt caption`; `mono` → `font-mono caption`. Vazio = "—".

**CopyField / Code** — `ui/UiCopyField.vue`: `<output>` mono `h-9 rounded-lg border bg-canvas select-all` + botão 92px "Copy" → **"Copied" verde (`border-success bg-success-bg`) por 2s** + toast. `ui/UiCode.vue`: `<figure>` `rounded-lg border bg-canvas`, legenda com linguagem + botão Copy, `<pre>` `body-s leading-5` rolável na horizontal e **focável** (`tabindex=0 role=region`).

**Abas — `ui/UiTabs.vue`**: `role="tablist"` `flex gap-6 border-b overflow-x-auto`; aba `py-2.5 text-body-s font-medium border-b-2 -mb-px`; ativa `border-accent text-fg`, inativa `border-transparent text-fg-muted hover:text-fg`; contador opcional `fg-subtle` tabular. Setas ←→, Home/End (roving tabindex).

**Menu — `ui/UiMenu.vue`**: painel teleportado `fixed z-50 rounded-[10px] border-border-strong bg-raised p-1 shadow-overlay`, largura padrão **208px**, `max-h-[min(80dvh,560px)]`, offset 6px do gatilho, `align` start/end/stretch, `placement` bottom/top. Itens `rounded-md px-2.5 py-[7px] body-s`, ativo `bg-subtle` com ícone `accent-text`; ícone 15px; `description` em caption; `checked` → `menuitemradio` + Check; `shortcut` em `<kbd>`; `danger` → `text-level-error`; `separator` (1px `bg-border`), `section`/`title` em overline uppercase. Teclado: ↑↓ Home End, Enter/Espaço, Esc (foco volta ao gatilho), Tab fecha; clique fora fecha; ↑/↓ no gatilho abre.

**Dialog — `ui/UiDialog.vue`** (`<dialog>` + `showModal()`, lógica em `composables/useModalDialog.ts`): `rounded-xl border-border-strong bg-raised shadow-overlay`, larguras **sm 400 / md 480 (padrão) / lg 640px**, `max-h-[85dvh]`; <640px: bottom sheet `rounded-t-2xl max-h-[92dvh]` com alça. Header `pt-4 pl-5 pr-3.5`: título `heading-m` (`aria-labelledby`), descrição `body-s fg-muted` (`aria-describedby`), × 32px ghost. Corpo `px-5 pt-4 pb-5` rolável. Rodapé `border-t bg-surface px-5 py-3.5`, botões à direita (`sm:justify-end`; no celular empilhados, primário em cima). `form` → Enter envia. Esc/fundo/× fecham (`dismissible`), com guarda `beforeClose` para alterações não salvas. Foco vai para `[autofocus]` ou primeiro campo e volta ao gatilho; rolagem da página travada.

**Confirm — `ui/UiConfirmHost.vue` + `useConfirm()`**: Promise; diálogo `sm`; lista opcional dos itens afetados (`rounded-lg border bg-canvas font-mono caption`); `requireText` exige digitar o nome ("Type **x** to confirm"); **foco inicial em Cancel** (ghost); confirmar = `danger` ou `primary`.

**Drawer — `ui/UiDrawer.vue`**: `<dialog>` lateral 288px / 85vw, mesmo comportamento modal; usado só para a nav no celular/tablet.

**Toast — `ui/UiToaster.vue` + `useToast()`**: região `aria-live="polite"`, **canto inferior direito** (`right-5 bottom-5`, largura **380px**) no desktop, **topo** (`inset-x-3 top-3`) no celular; cartão `rounded-[10px] border-border-strong bg-raised shadow-overlay py-3 pl-3.5 pr-2.5`, ícone 18px (success CircleCheck verde, error CircleAlert vermelho, info Activity azul), mensagem `body-s medium`, ação opcional em `accent-text`, × 24px. Duração **4s (success/info), 6s (error)**, `0` = fixo; **pausa no hover/foco**; máximo **4** empilhados (o mais antigo sai). error usa `role="alert"`, demais `role="status"`.

**Alert — `ui/UiAlert.vue`**: faixa inline `rounded-lg px-3.5 py-2.5 gap-2.5` com fundo `-bg` do tom e ícone 16px na cor do tom (error CircleAlert, warning TriangleAlert, info Activity, success CircleCheck); texto `body-s fg`; ação inline à direita (`body-s medium` cor do tom, underline no hover), ex. "Try again", "Unsnooze".

**Empty state — `ui/UiEmptyState.vue`**: centralizado `px-6 py-10 gap-2.5`; círculo 44px `bg-subtle fg-muted` com ícone 20px; título `heading-m`; descrição `body-s fg-muted max-w-sm`; ações abaixo. Sempre aponta a próxima ação ("No issues yet" → primary "Set up an SDK"; "No issues match" → "Clear filters").

**Skeleton — `ui/UiSkeleton.vue`**: `row` (linha de tabela com barras 10px `rounded-full bg-subtle`), `line`, `block` (`rounded-lg`, min 64px); `role="status"` com label ("Loading issues"). Sempre no formato do conteúdo final.

**Meter — `ui/UiMeter.vue`**: barra 6px `rounded-full bg-subtle`, máx. 288px; accent < 80%, warning ≥ 80%, error 100%; `role="meter"`.

**ExternalLink — `ui/UiExternalLink.vue`**: inline (`body-s medium accent-text` + ícone 14px) ou button (= secondary); `target=_blank rel=noopener noreferrer` + "(opens in a new tab)" sr-only; inerte `opacity-45`.

**SetupStep — `app/AppSetupStep.vue`**: passos numerados em `<ol class="divide-y">`, `px-5 py-4.5`; círculo 24px: current accent-subtle, done success com Check (+ ação "Change"), locked subtle com hint; conteúdo indentado 38px.

**Auth — `app/AuthShell.vue`**: duas colunas ≥1024px: painel de marca `w-[44%] max-w-[640px] bg-sidebar border-r px-16 py-14` (logo 32px, frase `text-display`, amostra decorativa de eventos) + formulário centralizado `max-w-[360px] gap-5`.

**Skip link** (`Layout.vue`): "Skip to content", `sr-only` → visível no foco, `fixed top-2 left-2 z-50 rounded-md bg-accent px-3 py-2 body-s medium`.

---

## 4. Padrões e regras

**Formulários e validação**: label sempre visível acima; erro abaixo do campo com ícone, `aria-describedby`, `aria-invalid`; erros de servidor de ações → toast de erro com a mensagem do servidor; Enter envia dentro de diálogo; botão mostra `loading`/`aria-busy` durante a ação; estado em andamento no label ("Merging...", "Loading..."). Listas que dependem da API: skeleton no lugar do select + texto vivo ("Loading channels from Slack…"), select desabilitado até chegar (`docs/plano-integracoes-painel.md`).

**Estados de dados** (ordem em cada view: loading → error → empty → conteúdo):
- Loading: `UiSkeleton` no formato da tela (dentro de `UiCard` para listas; blocos de 106px para métricas).
- Erro de carregamento: `UiAlert tone="error"` com "Try again".
- Vazio: `UiEmptyState` dentro de `UiCard`, com próxima ação.

**Confirmações destrutivas**: nunca `confirm()`; `useConfirm({ title, description, confirmLabel: verbo+objeto, tone: 'danger', items?, requireText? })`. Alto impacto (excluir projeto) exige digitar o nome. Foco começa em Cancel. Cartão "Danger zone" com `tone="danger"` e item vermelho na section nav.

**Tabelas**: `<table>` semântica sempre (mesmo virando cartão no celular), `caption` sr-only, `th scope="col"`, números tabulares e alinhados à direita, densidade **~44px por linha** (plano), seleção com checkbox + barra de lote sticky, Esc limpa seleção (plano).

**Gráfico — `app/AppTrendChart.vue`**: barras SVG (`data-chart`) em `fill-accent opacity-75`, barra ativa `fill-accent-hover`, `rx=1`, gap 4 (ou 1.5 se >60 barras), altura padrão **180px**; 3 linhas de grade `stroke-border`; eixo Y 32px à esquerda (máx. arredondado, metade, 0) em `caption fg-subtle`; eixo X com uma data por dia ("Dec 9"), rótulos alternados ocultos no celular; tooltip `rounded-md border-border-strong bg-raised shadow-overlay px-2.5 py-1.5` (data caption fg-muted + "N events" body-s medium), preso às bordas; acessível: um tab stop, setas navegam buckets, `aria-live` lê o valor, tabela sr-only com totais por dia. Plano: níveis com o mesmo par de cores do badge também em gráficos.

**Acessibilidade** (critério de pronto, §9 do plano): landmarks `header/nav/main/section`; `aria-current="page"` na nav e no último crumb; skip link; foco visível global `outline: 2px solid accent; outline-offset: 2px` (inputs: anel 3px `accent/25`); `<dialog>` nativo; menus com padrão ARIA menu; abas ARIA tabs; contraste AA testado; blocos roláveis focáveis; axe-core (WCAG 2.2 AA) sem violações em claro e escuro com modal/menu abertos; ícones `aria-hidden`; links externos anunciam nova aba; tudo por teclado. Atalhos opcionais previstos na lista de issues: `j/k`, `x`, `r`, `?` (plano; não verifiquei se implementados).

**Copy/tom**: inglês, curto, sentence case ("Set up an SDK", "Copy", "Copied", "Try again", "Clear filters", "No issues yet"); botões com verbo + objeto ("Delete 2 issues", "Verify & save", "Send test"); toasts de sucesso curtos e no passado ("DSN copied", "2 issues resolved"); erro de cópia instrui o que fazer ("Could not copy — select the text and copy it manually"); subtítulos explicam a tela em uma frase.

**Toasts**: só para retorno de ações (sucesso/erro/cópia), nunca para erro de formulário (vai no campo) nem para erro de carregamento (vai em `UiAlert`).

---

## 5. Figma
> **No Umami a ferramenta é o FigCraft**, não o Figma (ver `plan.md`, regra 7). Esta seção descreve só como o Sentinel organizou o arquivo dele; a estrutura de páginas e a regra de nomes iguais entre design e código valem, a ferramenta não.

- Arquivo **"Sentinel · Redesign do painel"**: https://www.figma.com/design/Q0WqtHyVVZQ5upP3aRar0n (citado em `docs/plano-integracoes-painel.md`).
- Páginas/quadros citados: **Fundação** (cores claro/escuro, tipografia, espaçamento, raio, níveis); **Componentes** (incl. quadro "Componentes · integrações"); **Telas** (desktop, tema escuro; ex. "12 · Integrations", telas 12a–12g, versões claras "…L", debug files 13a–13e); **Interações** (modal de formulário, confirmação destrutiva, menu Snooze, toasts); **Celular** (375px; M6, M7). Variáveis: coleção **"Sentinel · Cores"** (modos Escuro/Claro). Ícones como `Icon/*`.
- Regra: cada componente do Figma tem um componente de código **com o mesmo nome e as mesmas props/variantes** (`Button` ↔ `UiButton` variant/size/icon/loading; `App/Sidebar`, `NavItem`, `App/TopBar`, `App/PageHeader`, `App/Subnav`, `App/Stat`, `App/SetupStep`, `Status`, `ExternalLink`…). Existe uma galeria dev (`views/dev/UiGallery.vue`) com os mesmos nomes/variantes. Code Connect ficou opcional e não foi feito.

---

## 6. Processo do redesign (reutilizável) — `docs/plano-redesign-painel.md`
1. **Diagnóstico em tabela** ("Onde estamos": framework, CSS, tokens, tema, ícones, estrutura, responsivo, interações, testes) antes de qualquer mudança.
2. **Objetivos numerados** + fora de escopo explícito; "sem regressão" (nenhuma mudança de API/rota/store; testes passam a cada tela).
3. **Decisões técnicas em tabela** (tema, decisão, por quê): tokens semânticos em CSS, tema por `data-theme`, fontes locais, lucide, `<dialog>`/popover nativos, composables Promise para confirm/toast, cva + tailwind-merge.
4. **Inventário de componentes Figma ↔ código** por camada (Fundação, Base, Superfície, Feedback, Sobreposição, App) com props principais. Regra: "se aparece em mais de um lugar ou tem comportamento, é componente".
5. **Tabela de padrões de interação "Hoje → Como fica"** (modal, confirmação, erro, sucesso/cópia, menu, lote, carregando, vazio, erro de carga, navegação, teclado, movimento) e **tabela por faixa de tela**.
6. **Etapas uma tela por vez** (0 Fundação com aliases das classes antigas → 1 Estrutura do app → 2 Auth → 3 Projetos → 4 Overview → 5 Issues → 6 Detalhe → 7 Releases → 8 Config. do projeto → 8b nova seção Connect → 9 Conta → 10 Admin → 11 Limpeza: remove aliases, desliga paleta padrão, axe, contraste, teclado, 375/768/1440).
7. **Ciclo por etapa**: Figma aprovado → implementação (visual + interações + celular) → typecheck, lint, testes → capturas 1440px e 375px comparadas ao Figma → revisão do dono → commit. Uma tela por commit, com antes/depois.
8. **Guarda automática** (teste que varre as views e falha com paleta crua/hex/svg inline/overlay manual/confirm/alert), com lista de exceções que **só pode encolher** e terminou vazia.
9. **Kanban** (Kaneo, projeto "Sentinel · Redesign do painel", sigla SNT): uma tarefa por etapa com arquivos e critério de pronto; colunas Em andamento → Em revisão (captura pronta) → Concluído (após aprovação + commit).
10. **Critério de pronto por etapa** (igual ao Figma claro/escuro; só componentes do inventário; testes; teclado; 375/768/1440; padrões de modal/menu; testes de componente para abrir/fechar/confirmar) e **tabela de riscos com mitigação**.

---

## 7. Mapeamento sugerido para `--zen-*` (react-zen) — **[palpite]**, não vem do Sentinel
Variáveis encontradas em `node_modules/@umami/react-zen/styles.css` do Umami e o token Sentinel equivalente:

| zen | Sentinel (claro / escuro) |
|---|---|
| `--zen-surface` / `-raised` / `-sunken` / `-overlay` | surface / raised / canvas / raised |
| `--zen-border` / `-strong` / `-muted` | border / border-strong / border (ou subtle) |
| `--zen-fg` / `-muted` / `-disabled` | fg / fg-muted / fg-subtle |
| `--zen-primary` / `--zen-primary-fg` | accent / accent-fg |
| `--zen-interactive-bg` / `-hover` / `-pressed` | raised / subtle / subtle (ou accent-subtle) |
| `--zen-focus-ring` / `--zen-focus-offset` | accent / 2px |
| `--zen-status-{error,warning,info,success}` (+ `-bg`, `-fg`) | level-error, level-warning, level-info, success (+ `-bg`) |
| `--zen-layer-backdrop` / `--zen-shadow` | backdrop / shadow-overlay |
| `--zen-font-family` / `-mono` | Inter Variable / JetBrains Mono Variable |
| `--zen-radius` | 8px (controles); cartões 10px |
| `--zen-layer-floating` / `-modal` / `-toast` | 50 / top layer / 60 |
| `--zen-palette-50…950` | sem equivalente (Sentinel não tem escala primitiva); gerar a partir do accent `#5b4ce6` se necessário |
