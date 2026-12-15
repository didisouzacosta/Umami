# L5 · Regras de layout e shell (FigCraft)

Os quadros da L5 (UMR-85) estão em `design/umami-redesign.figcraft`, ao lado dos quadros da L4:

- **L5.1 · Grid 1440 / 768 / 375** e **L5.1 · Contêineres e regras** (UMR-105);
- **L5.2 · Componentes do shell**, **Sidebar**, **Barra superior e menus** e **Celular e gaveta** (UMR-106);
- **L5.3 · Shell 1440 / 768 / 375** e **L5.3 · Estados globais** (UMR-107).

Cada quadro tem a versão Escuro, feita com as mesmas instâncias no modo Escuro das variáveis. A exceção é o quadro de
componentes, que não é duplicado para não repetir componentes principais: o PNG escuro dele foi exportado trocando o
modo. As decisões do grooming (de 1 a 11) estão na UMR-85.

Tudo aqui é desenho: nenhuma rota entra ou sai, e as permissões não mudam. A única mudança de comportamento aprovada
pelo dono são os grupos recolhíveis da navegação do site, com o estado guardado no navegador.

**Regras que valem em todos os quadros** (de `.claude/redesign/design-system.md`):

- **Espaço:** só a escala do iOS (2, 4, 8, 12, 16, 24, 32, 40, 48 e 64).
- **Cantos:** contínuos (`cornerSmoothing` 0,6) e concêntricos, com cápsula nos selos.
- **Interação:** recuo interno mínimo e hover em tudo que é interativo.
- **Estilo:** só variáveis e estilos de texto do arquivo.

## L5.1 · Regras de layout e contêineres

`l5-1-grid-{1440,768,375}-{claro,escuro}.png`, `l5-1-conteineres-{claro,escuro}.png`

- **Grid:**
  - **desktop (1024 px ou mais):** 12 colunas e conteúdo de até 1.152 px, centralizado;
  - **tablet (768 a 1023 px):** 8 colunas;
  - **celular:** 4 colunas;
  - **formulário:** 768 px;
  - **PageBody:** deixa de ter 1.320 px.
- **Navegação:** sidebar fixa de 240 px a partir de 1024 px e gaveta de 288 px abaixo disso. A barra superior tem 56 px.
- **PageContainer:** largura e recuo para cada faixa de tela.
- **PageHeader:** título, descrição e ações.
- **Variante do site no PageHeader:**
  - **à esquerda:** favicon e, em coluna, a cápsula "N online" da L4.3, o nome (24 px SemiBold) e o domínio em
    `fg-muted`;
  - **à direita:** o período e Editar, como botão de ícone;
  - **abaixo:** o filtro e os chips;
  - **no tablet (refeito na L11):** Editar fica na linha do nome, o período na linha do filtro, à direita, e os chips na
    linha de baixo.
- **Exemplos de ocupação:** cartões em 3, 4, 6 e 12 colunas.

## L5.2 · Componentes do shell

`l5-2-componentes-*.png`, `l5-2-sidebar-*.png`, `l5-2-barra-e-menus-*.png`, `l5-2-celular-*.png`

- **Componentes:**
  - "Item de navegação" (Completo e Recolhido × Padrão, Hover e Ativo);
  - "Cabeçalho de grupo" (Aberto, Fechado e Hover);
  - "Cartão do usuário" (Padrão, Hover e Aberto);
  - "Segmento do breadcrumb" (Padrão, Hover e Atual);
  - "Logo";
  - 36 ícones de navegação de 16 px.
- **Sidebar:**
  - **topo:** a marca e o botão de recolher;
  - "Voltar" nos contextos internos;
  - **rodapé:** o cartão do usuário, fixo, com a lista rolando por dentro;
  - **recolhida:** 64 px, só com ícones e tooltip. O estado continua sem ser lembrado.
- **Os quatro contextos, item a item:**
  - **principal**, com e sem time;
  - **site:** cinco grupos recolhíveis, com os itens do Cloud marcados "nuvem";
  - **configurações;**
  - **admin.**
- **Grupos do site:** abertos por padrão, com o estado guardado no `localStorage`. No exemplo, Público aparece fechado.
- **Breadcrumb:** Time ▾ / Entidade ▾ / Página.
  - O primeiro nível troca o time; o segundo, a entidade.
  - O último é texto, sem link.
  - Nome longo termina em reticências.
- **Menus:**
  - **troca de time:** Minha conta, os times, o time inadimplente apagado e "Gerenciar times";
  - **usuário:** abre para cima, com Configurações, Idioma ▸, Tema ▸ (Claro e Escuro), Admin, Docs e Suporte, e Sair.
- **Celular:**
  - barra de 56 px com ☰ e o último nível do breadcrumb;
  - gaveta de 288 px com a mesma sidebar e o breadcrumb de time e entidade no topo.

## L5.3 · Shell montado e estados globais

`l5-3-shell-{1440,768,375}-{claro,escuro}.png`, `l5-3-estados-{claro,escuro}.png`

- **Shell:** a visão geral de um site em 1440, 768 e 375, com a sidebar, a barra, o PageHeader do site e a ocupação do
  grid. No exemplo de 1440, só o grupo Tráfego está aberto.
  - No celular, Editar fica na linha do nome e o seletor de período ocupa a largura toda na linha de baixo.
- **Erro numa página:** dentro do shell, centralizado, com:
  - o ícone de alerta em `error`;
  - "Ocorreu um erro.";
  - a orientação padrão, igual em todos os erros: "Não foi possível carregar agora. Tente de novo; se continuar, fale
    com o administrador.";
  - o código do erro, quando existir;
  - o botão "Tentar de novo".
- **404:** tela inteira, fora do shell, com a marca, "Página não encontrada." e "Ir para o início".
- **ErrorBoundary e erro do conteúdo (PageBody):** o mesmo padrão, com a orientação padrão e "Tentar de novo", sem
  código. Nenhum erro mostra mensagem do servidor nem pilha (decisão do dono, 2026-12-15, UMR-184).
- **Aviso de nova versão:** o Alerta Info da L3.1, com 600 px de largura, no topo, com a sombra de sobreposição e os
  botões "Ver mais" e "Fechar".
- **2FA obrigatório:** modal M sem o X e sem Cancelar, com o conteúdo centralizado na ordem do processo:
  - o QR de 160 px;
  - o segredo com "Copiar código";
  - uma divisória;
  - o código de 6 dígitos;
  - "Confirmar" na largura toda, habilitado só com os 6 dígitos.
- **Time indisponível (só no Cloud):** quando a assinatura do time está em atraso e a pessoa não é dona, aparece no
  lugar do conteúdo, dentro do shell, com o ícone de cadeado em `warning`.

## Para a implementação (E0.7 e E1.1 a E1.4)

- **Ícones:** todo ícone lucide que o código ainda não importa (como lupa, megafone, alerta, recarregar, casa, cadeado
  e barra lateral) exige rodar `node cloudflare/stubs/generate-lucide-react.mjs`.
- **Rótulos novos de i18n:**
  - "Tentar de novo", "Ir para o início" e "Detalhes técnicos";
  - os nomes dos grupos da navegação, se ainda não existirem, e o selo "nuvem";
  - os textos fixos de hoje: "Manage teams", "Light"/"Dark" e os dois textos de "This team is temporarily
    unavailable".
- **Textos que ficam como estão:** o texto do 2FA ainda fala em "além de sua senha", embora o login seja só por link
  mágico. É uma string do i18n e não muda sem pedido.
- **Comportamento novo:** os grupos recolhíveis do site, com o estado no `localStorage`. A sidebar recolhida passa de
  60 para 64 px e continua sem ser lembrada.
- **Sem mudança:** coleta, Access, rotas, permissões e estado na URL.

## No código (E1.1, UMR-8)

- **E1.1.1 · Contêineres:** `components/common/PageBody` (1.152 px; recuo 16, 24 a partir de 768; topo 24, 32 a
  partir de 1024; fim 48; variante `form` de 768) e `PageHeader` (título 24 SemiBold, ações à direita, sem borda).
- **E1.1.2 · Sidebar:** `src/components/shell/` (`Sidebar`, `NavItem`, `NavSection`, `BackNavItem`, `MainNav`); itens
  de cada contexto em `nav.tsx`. O cartão do usuário é da E1.2: até lá, o rodapé tem o `UserButton` de antes.
- **E1.1.3 · Navegação do site:** `WebsiteNav` com os grupos recolhíveis (o navegador guarda os fechados em
  `umami.website-nav.closed`) e o selo "nuvem". Replays continua até a UMI-43.
- **E1.1.4 · Barra:** `TopBar` com o breadcrumb (regras em `breadcrumb.ts`) e o skip link. Em link, pixel e board, o
  breadcrumb termina na entidade.
- **E1.1.5 · Celular e tablet:** o ☰ da barra abre a gaveta (`MobileDrawer`), com a mesma `Sidebar` e o time e a
  entidade no topo; em 768 o breadcrumb inteiro, abaixo dele só o último nível. Saíram `SideNav`, `TopNav` e
  `MobileNav`.
- **Tokens:** `--ds-layout-content`, `--ds-layout-form`, `--ds-layout-sidebar`, `--ds-layout-sidebar-collapsed`,
  `--ds-layout-drawer`, `--ds-layout-topbar` e `--ds-text-heading-xl`.

## No código (E1.2, UMR-9)

- **E1.2.1 · Textos:** `label.light`, `label.dark`, `label.system` e `label.manage-teams` nos 54 idiomas. Em pt-BR,
  "Gerenciar equipes", para combinar com o "Equipes" do mesmo menu. O `ThemeModeSelector` passou pelo i18n.
- **E1.2.2 · Cartão e menu do usuário:**
  - **Cartão:** `UserButton` com `shell/UserCard` (avatar de iniciais, nome em heading-s, função em caption e ⇅). Ele
    tem 54 de altura, recuo 8, raio de cartão, e fica com o fundo subtle no hover e aberto. Recolhido, só o avatar,
    num quadrado de 40.
  - **Menu:** tem a largura do cartão e abre para cima.
  - **Itens:** vêm de `shell/userMenu.ts`. "Sair" fica sem a cor de perigo e "Administrador" segue `label.admin`.
  - **Galeria:** `cartao-do-usuario` e `menu-do-usuario`, comparados com a L5.2.
- **E1.2.3 · Menu do time:**
  - **Itens:** "Minha conta" com ✓ fora de time; o cabeçalho "Equipes" (`label.teams`) com os times; e "Gerenciar
    equipes" com o ícone de ajustes.
  - **Medidas:** 280 de largura.
  - **Time com pagamento em atraso:** fica em `fg-subtle`, sem o texto "pagamento pendente".
  - **Onde está a lógica:** `shell/teamMenu.ts`.
  - **Galeria:** `menu-do-time`.

## No código (E1.3, UMR-10)

- **E1.3.1 · Configurar o 2FA:** `TwoFactorSetupModal` em M (600), tudo no centro: o número do passo num círculo
  `accent-subtle` (o leitor de tela ouve "Etapa 1"), o QR de 160, o segredo em grupos de 4 (`groupSecret`, em
  `lib/two-factor/display.ts`; copiar usa o valor puro) com "Copiar código" sem ícone, a divisória e os dígitos.
  - **Exigido:** `isCentered` no `ds/Modal` (título no centro, 16 em cima e embaixo, sem linha), sem × nem Cancelar,
    "Confirmar" na largura toda.
  - **Opcional:** o cabeçalho de sempre, com ×, e "Cancelar" e "Confirmar", como na L11.1.
  - **375:** `fillPhone`, a tela cheia da L11.1.
  - **Saíram**, como no quadro: as frases de cada passo e o "Etapa 1" visível.
  - **Dígitos:** o `OtpInput` passou a caixas de 44 × 52, vazias, com o dígito em heading-l, como na L5.3 e na L6.3. Vale
    também para o login com 2FA e para desativar o 2FA.
  - **Comparação:** suíte `dois-fatores` do `scripts/visual-compare.mjs`, com a API simulada e o recorte do painel. O
    "Confirmar" do exigido fica fora da conta: a prancha o desenha habilitado com 2 dígitos.

## No código (E1.4, UMR-11)

- **E1.4.1 · Erro numa página:** `components/common/ErrorState` (ícone de 48 em `error`, título em heading M, orientação
  padrão, código em mono `fg-subtle` e "Tentar de novo"). Ele é usado no `app/(main)/error.tsx`. O código é o `digest` do
  Next, conferido por `error-digest.ts`: só aparece se for curto e sem caracteres estranhos. Galeria: `erro-na-pagina`.
- **E1.4.2 · ErrorBoundary e PageBody:** o mesmo `ErrorState`, sem código: em tela inteira no `ErrorBoundary`, e em h2
  no `PageBody`, porque o h1 é do cabeçalho da página. Nenhum erro mostra mensagem do servidor nem pilha; o
  `ErrorBoundary` continua mandando os dois para o console. Galeria: `erro-sem-codigo`.
- **E1.4.3 · 404:** `app/not-found.tsx`, em tela inteira, fora do shell e sem dados do usuário, com a marca, "404",
  "Página não encontrada." em heading L e "Ir para o início" (ícone de casa, leva a `/`). A coleta (`script.js`,
  `/api/send` e `/api/batch`) não muda.
- **E1.4.4 · Aviso de nova versão:** a regra de exibição está em `app/(main)/update-notice.ts`
  (`shouldShowUpdateNotice`). O alerta ganhou a sombra `--ds-shadow-overlay`. Ele continua centralizado na janela e
  avisa das versões do Umami original: não é atualização de PWA, porque o app não tem service worker. Galeria:
  `aviso-de-versao`.
- **E1.4.5 e E1.4.6 · Orientação e "Tentar de novo" em todos:** a linha `message.error-guidance` aparece em todo erro.
  O `PageBody` recebe `onRetry`, e o Tempo real passa o `refetch`.
- **Textos novos:** `message.error-code`, `message.error-guidance` e `label.go-home`, nos 54 idiomas. Ícone novo:
  `House`.
