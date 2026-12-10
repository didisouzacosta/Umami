# Design system do Umami

> **Status: a definir na etapa E0** (tarefas `E0.1` a `E0.7` no Kaneo). Este arquivo vira a fonte única do design system quando a E0 for aprovada. Até lá, nenhuma tela é redesenhada.

## Ponto de partida

- **Referência visual:** o painel do Sentinel, descrito em [`sentinel-reference.md`](sentinel-reference.md) (tokens, layout, componentes, padrões e processo). A linha visual é a mesma; o código não é compartilhado (o Sentinel é Vue + Tailwind; o Umami é React + `@umami/react-zen`).
- **Onde o tema mora:** os tokens `--zen-*` do react-zen, sobrescritos em um único arquivo de tema (hoje, `src/app/global.css`). A seção 7 da referência traz uma proposta de mapeamento `--zen-*` → token do Sentinel, ainda a validar na E0.1.
- **Componentes próprios:** `src/components/ds/`, só onde o react-zen não cobre o padrão (shell, page header, section nav, stat, empty state, confirmação, toaster etc.).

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
| Gráficos | Chart.js 4 (`chart.js` `^4.6.1`, `chartjs-adapter-date-fns`), aliasado para um stub no build da Cloudflare; mapa com `react-simple-maps`. Cores fixas em hex: `THEME_COLORS` (claro/escuro: primary `#2680eb`, texto, linha, preenchimento) e `CHART_COLORS` (12 cores), derivadas em `getThemeColors` com `colord`. O primary dos gráficos (`#2680eb`) não é o accent do tema (azul-500). | Chart.js importado em **2** arquivos; `THEME_COLORS`/`CHART_COLORS` em **12** arquivos; **20** hex em `constants.ts` | `src/components/charts/Chart.tsx`, `src/components/metrics/Legend.tsx`, `src/lib/constants.ts:245`, `src/lib/colors.ts`, `cloudflare/stubs/chart.js` | M11 |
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

## O que a E0 precisa fechar aqui

1. Tokens: cores semânticas (claro e escuro, com o contraste AA testado), tipografia, espaçamento, raios, sombras, z-index e movimento.
2. Layout: largura máxima (1152 px; 768 px em formulários), padding, breakpoints (640/768/1024), grids, sidebar (240 px) e gaveta (288 px), top bar (56 px).
3. Componentes: cada um com variantes, tamanhos e estados, e o nome igual ao do FigCraft.
4. Padrões: formulários e validação, estados (carregando → erro → vazio → conteúdo), confirmações destrutivas, tabelas (que viram cartões no celular), toasts, gráficos e acessibilidade.
5. Copy: o tom e o formato dos rótulos (verbo + objeto), sempre via i18n.
6. FigCraft: caminho do arquivo **Umami · Redesign do painel** (`.figcraft`) e das páginas Fundação, Componentes, Telas, Interações e Celular. O design system e os layouts são feitos só no FigCraft, pelo MCP `figcraft-app`.
