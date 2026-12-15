# L6 · Autenticação (FigCraft)

Os quadros da L6 (UMR-86) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 40000 (claro) e
x 50000 (escuro):

- **L6 · Componentes de autenticação** e **L6 · Painel de autenticação**;
- **L6.1 · Login** (UMR-112): padrão, enviando, erro, "Confira seu e-mail" e reenviando;
- **L6.2 · Link mágico** (UMR-113): confirmar, entrando, erro e link inválido;
- **L6.3 · 2FA e transições** (UMR-114): código, código de reserva, verificando, erro, bloqueado e Carregando.

Cada estado existe em 1440, 768 e 375, claro e escuro. Os PNGs (escala 2) se chamam
`l6-{1,2,3}-{estado}-{1440,768,375}-{claro,escuro}.png`. As decisões do grooming estão na UMR-86.

Tudo aqui é desenho: nada muda em rota, API, token, Access ou coleta. Os quadros usam só `voce@exemplo.com` e códigos
falsos, e nenhum texto revela se um e-mail tem conta.

## Estrutura

- **Desktop (1024 px ou mais): tela dividida** (pedido do dono em 2026-12-12), em todas as telas menos a de Carregando.
  - Fundo `surface`, recuo de 16 px e duas metades iguais com 16 px entre elas.
  - **Esquerda:** o Painel de autenticação, com a marca, a frase e o desenho de ondas.
  - **Direita:** o formulário, com 360 px, centralizado e sem cartão.
- **Tablet (768 a 1023 px):** a marca acima de um cartão de 400 px (`surface`, borda, raio 16, recuo 32), centralizado
  sobre o `canvas`.
- **Celular (até 767 px):** a marca e o mesmo cartão do tablet, centralizados na tela (ajuste pedido em 2026-12-12).
  - O cartão tem a largura toda menos 16 px de margem, raio 16 e recuo 24.
  - Campos e botões têm 44 px de altura, para o toque.
  - No código: `min-height: 100dvh` com rolagem, para o campo em foco continuar visível com o teclado aberto.
- **Carregando:** a marca e o spinner no centro, em qualquer largura. Serve à raiz, ao logout e ao SSO.

- **No código (E2.1.2, UMR-166):** a moldura é o `AuthLayout`, em `src/app/login/AuthLayout.tsx` e
  `AuthLayout.module.css`, usado pelo `LoginPageWrapper` (login, link mágico e 2FA). Junto dele ficam
  `AuthHeader` (ícone, título e descrição; `focusOnMount` leva o foco ao título ao trocar de tela),
  `AuthStack` (blocos com 24 px), `AuthNote` (body-s, como a validade do link) e `AuthActions` (botões com
  8 px). O raio do cartão é o token novo `--ds-radius-auth-card` (16 px), e a borda fica dentro do recuo,
  como no quadro. O carregando do login ficou com o `Loading` do zen até a E2.3.2. O 2FA já está na moldura,
  com o conteúdo antigo (só saíram o logo repetido e a largura mínima de 300 px) até a E2.2.
- **No código (E2.2.2, UMR-188):** o 2FA segue `l6-3-2fa-{codigo,reserva,verificando,erro,bloqueado}` com
  `AuthHeader` (ícone `ShieldCheck`), `AuthStack` e `AuthActions`. O rótulo "Código do aplicativo" (body-s,
  `fg-muted`) dá nome ao grupo das seis caixas, que ficam com 52 px também no celular. O erro fica em caption
  `--zen-status-error` abaixo do campo, e o bloqueio num `Alert` de aviso. A suíte `magic-link` do
  `visual-compare.mjs` tem as cinco telas (partial token plantado e verify simulado): 84 pares, mínimo 99,56%.
- **No código (E2.3.2, UMR-189):** o Carregando é a `LoadingScreen`, em `src/components/ds/LoadingScreen.tsx` e
  `LoadingScreen.module.css`: `min-height: 100dvh` sobre o `canvas`, a marca da moldura (logo `aria-hidden` e
  "umami" em heading-l) e, 24 px abaixo, um spinner de 20 px em `accent` (arco de três quartos, sem trilho,
  ponta redonda). É um `role="status"` com o rótulo `label.loading`, aparece na hora e continua girando com
  `prefers-reduced-motion` (classe `animate-spin`, exceção do `theme.css`). Substitui o `Loading` do zen e o
  `return null` na raiz, no logout, no SSO, no `LoginPageWrapper` e no carregando do usuário e do time do
  `App.tsx`; os outros carregandos do app ficam. A regra de destino da raiz foi para `src/app/root-redirect.ts`
  (com teste), e o `page.test.tsx` do upstream saiu. O `/sso` sem `url` ou sem `token` volta à
  raiz em vez de girar para sempre. Na suíte `magic-link`, a tela `carregando` (login com o
  verify pendente): 375 99,91% / 99,92%, 768 99,97% / 99,97%, 1440 99,98% / 99,98% (claro / escuro); a suíte
  toda, 90 pares, mínimo 99,56%.

## Componentes novos

- **Painel de autenticação:** fundo `accent-subtle`, raio 24, quatro ondas em `accent` (opacidade 0,06, 0,08, 0,14 e 1)
  e as bolinhas das visitas na borda delas.
- **Marca de autenticação:** o logo e "umami". É a marca: não passa por tradução.
- **Cabeçalho de autenticação:** ícone de 40 px em círculo `accent-subtle`, título e descrição. Ícone e descrição são
  opcionais.
- **Campo de código:** seis caixas de 44 × 52 px, com 8 px entre elas. Estados Padrão, Hover, Foco, Preenchido, Erro e
  Desabilitado.
- **Ícones de 20 px:** envelope, entrar, escudo e atenção (lucide `mail`, `log-in`, `shield-check` e
  `triangle-alert`). Os que faltarem no stub pedem `node cloudflare/stubs/generate-lucide-react.mjs`.

## Animação do painel (aprovada em 2026-12-12)

O painel **é animado**, e isso faz parte da entrega da E2.1 (tarefa própria: UMR-115). A referência é o protótipo
[`l6-painel-animacao.html`](l6-painel-animacao.html): abra no navegador; ele tem botões para trocar o tema e para ver
sem movimento. O desenho que vale continua sendo o do FigCraft.

| Onda | Diâmetro (painel de 696 px) | Cresce até | Atraso | Bolinhas | Volta completa |
|---|---|---|---|---|---|
| 1 (centro) | 340 px | 1,05 | 0 s | nenhuma | — |
| 2 | 600 px | 1,04 | 0,6 s | 2 de 16 px | 63 s |
| 3 | 860 px | 1,035 | 1,2 s | 3 de 12 px | 90 s |
| 4 | 1.120 px | 1,03 | 1,8 s | 5 de 10 px | 118 s |

- **Ondas:** crescem e voltam em ciclos de 10 s (5 s para cada lado, `ease-in-out`). O atraso faz o movimento ir do
  centro para fora.
- **Bolinhas:** circulam pela borda da onda, no sentido horário, em velocidade constante de cerca de 30 px/s. São
  espaçadas por igual, para haver sempre pelo menos uma à vista. Elas ficam dentro da onda e acompanham o crescimento.
- **Quadro inicial:** em repouso, o painel é igual ao layout aprovado.
- **Só CSS:** `@keyframes` com `transform`, sem biblioteca e sem JavaScript.
- **Responsivo:** as medidas são proporcionais à largura do painel (`cqw`) e o desenho fica preso à base.
- **`prefers-reduced-motion: reduce`:** painel parado. A comparação visual com o layout (95% ou mais) usa esse modo.
- **Leitor de tela:** o desenho é decorativo (`aria-hidden`).
- **Sem botão de pausa:** a WCAG 2.2.2 pede um controle para movimento contínuo. O dono aprovou sem ele, por ser um
  painel de uso interno; a preferência do sistema continua valendo.
- **No código (E2.1.1, UMR-115):** `AuthPanel`, em `src/components/ds/AuthPanel.tsx`, com os números das ondas e das
  bolinhas em `src/lib/auth-panel.ts` (o componente e os testes usam os mesmos). Raio no token novo
  `--ds-radius-panel` (24 px). O contêiner do `cqw` é o desenho, que ocupa o painel todo, e não o painel, cujo recuo de
  40 px o `cqw` descontaria. A frase são duas chaves do i18n (`message.auth-panel-understand` e
  `message.auth-panel-respect`), uma por linha. O painel ocupa a altura do pai; mostrar só a partir de 1024 px e
  ligá-lo no login, no link mágico e no 2FA fica para a moldura da E2.1. Na galeria:
  `painel-de-autenticacao` (contra este quadro), `painel-de-autenticacao-na-tela` (contra o login de 1440) e o de
  1024, sem quadro.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Painel | não existe | "Entenda suas visitas. Respeite quem visita." |
| Título do formulário de e-mail | não existe | "Entrar no Umami" |
| Botão do 2FA | "Verifique" | "Verificar" |
| Alternar para a reserva | "Use um código de backup" | "Usar código de reserva" |
| Campo da reserva | "Código de backup" | "Código de reserva" |
| Voltar da reserva | "Autenticação de dois fatores" | "Usar código do aplicativo" |
| Bloqueio | "Muitas tentativas fracassadas. Tente novamente em {time}." | "Muitas tentativas. Tente de novo às {time}." |

- O `{time}` do bloqueio é a hora em que ele termina, sem os segundos.
- Os títulos das abas e os `aria-label` das caixas do código também passam ao i18n.
- O 429 continua com o erro genérico.
