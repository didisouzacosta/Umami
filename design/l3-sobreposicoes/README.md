# L3 · Feedback e sobreposições (FigCraft)

Quadros da fase de layout do redesign (UMR-83), no arquivo `design/umami-redesign.figcraft`, página **Componentes**:

- **Feedback e sobreposições · Claro / Escuro** (L3.1);
- **Modal e confirmação · Claro / Escuro** (L3.2);
- **Menu, tooltip, popover e gaveta · Claro / Escuro** (L3.3).

O escuro usa instâncias dos mesmos componentes, no modo Escuro das variáveis. Decisões do grooming na tarefa do
Kaneo.

**Regras que valem em todos os quadros** (de `.claude/redesign/design-system.md`):

- conteúdo de 1296 px em 12 colunas, espaços só da escala 4, 8, 12, 16, 24, 32, 48 e 64;
- cantos contínuos (`cornerSmoothing` 0,6) e concêntricos: menu 10 com recuo 4 e itens 6, barra lateral 12 com
  recuo 4 e botões 8;
- recuo interno mínimo: nada encosta em borda, fundo ou anel;
- hover em tudo que se toca: os botões, o × e os itens de menu usam as variantes de hover da L1 e desta tarefa.

As molduras seguem a decisão 8:

| Peça | Raio |
| --- | --- |
| Modal | 14 |
| Menu, toast e popover | 10 |
| Tooltip | 6 |
| Bottom sheet e gaveta | 18 só nos cantos livres |

Todas são `raised`, com a sombra `shadow-overlay`.

## L3.1 · Alerta e toast (aprovada)

`l3-1-alerta-toast-claro.png`, `l3-1-alerta-toast-escuro.png`

- **Alerta:**
  - **Variantes:** Informação, Sucesso, Aviso e Erro.
  - **Medidas:** fundo `*-bg`, raio 10, recuo 12 em cima e embaixo e 16 dos lados.
  - **Conteúdo:** ícone de 16 px na cor do status, título de 14 px SemiBold em `fg`, descrição de 13 px em `fg-muted`.
  - **Propriedades:** Título, Descrição e Ações (outline sm e quiet sm).
  - **Aviso de atualização:** vira o alerta de Informação com as duas ações, fixo no topo, centrado, com 600 px.
- **Toast:**
  - **Variantes:** Sucesso e Erro, sem botão de ação.
  - **Medidas:** 380 px, `raised` com borda, raio 10, `shadow-overlay`.
  - **Conteúdo:** ícone, mensagem de 13 px e o × (botão de ícone quiet sm).
  - **Posição:** canto inferior direito no desktop, topo no celular, a 16 px das bordas.
  - **Tempo:** 3 s, como hoje.
- **Ícones de status (lucide):** Info, CircleCheck, TriangleAlert, CircleAlert e X.

**No código (E0.5.1, UMR-147):**

- O visual dos dois está em `src/app/feedback.css`; o alerta é o `Alert` de `components/ds/Alert`, e o toast continua
  sendo o `toast()` do zen.
- Os ícones de status entram por máscara no CSS, com o traçado do lucide: o toast e o alerta de erro do `Form` do zen
  não aceitam ícone.
- O aviso de atualização usa só o título, com o texto de hoje ("Uma nova versão v3.1.0 do Umami está disponível!"), e os
  rótulos de hoje nos botões. Fica a 16 px do topo e, no celular, a 16 px dos lados.
- Do tablet para cima (768 px), o toast fica no canto inferior direito; abaixo disso, no topo.
- Com movimento reduzido, o toast aparece sem deslizar.

## L3.2 · Modal, confirmação e modal dinâmico (aguardando aprovação)

`l3-2-modal-confirmacao-claro.png`, `l3-2-modal-confirmacao-escuro.png`, `l3-2-modal-dinamico-claro.png`

- **Modal:**
  - **Tamanhos:** P 400, M 600, G 800 e Tela cheia (até 1320, sem rodapé).
  - **Cabeçalho:** título de 16 px (heading-m) e o × de 32 px.
  - **Corpo:** recuo 24.
  - **Rodapé:** botões à direita, 8 entre eles.
  - **Fundo:** fica centrado sobre o `backdrop`. Esc, × e clique fora fecham; o foco fica preso (Base UI, como hoje).
- **Confirmação:**
  - **Variantes:** Padrão, Destrutiva e Digitar para confirmar, no tamanho P.
  - **Destrutiva:** ícone num quadrado de 40 px em `error-bg` e o botão de perigo.
  - **Digitar para confirmar:** o botão só habilita quando o texto confere.
  - **Sem ×:** Esc e Cancelar fecham. Os fluxos de hoje não mudam.
- **Modal dinâmico:** acrescentado a pedido do dono em 2026-12-11.
  - **Enviando:**
    - uma barra indeterminada de 2 px corre na divisa entre o cabeçalho e o corpo; na confirmação, que não tem
      cabeçalho, entre o corpo e o rodapé;
    - campos, Cancelar e × ficam desabilitados, e Esc e o clique fora não fecham;
    - o botão principal usa a variante Carregando da L1, com o rótulo no gerúndio.
  - **Com progresso:** barra determinada no corpo, com a etapa e a porcentagem.
  - **Erro:** alerta de erro no topo do corpo, os comandos voltam e o botão vira "Tentar de novo".
  - **Sucesso:** o modal fecha e o toast confirma, como hoje.
  - **Barra de progresso:** componente com as variantes Determinada e Indeterminada, trilho `subtle`, valor
    `accent`, 4 px em cápsula. Com movimento reduzido, a indeterminada pulsa em vez de correr.
- **Celular · 375:**
  - **P e M:** viram bottom sheet, com cantos de cima no raio 18, alça de 36 × 4, até 92% da altura, botões na
    largura toda e 32 de recuo embaixo.
  - **Confirmação:** também vira bottom sheet.
  - **G e tela cheia:** ocupam a tela, com o rodapé fixo.
- **No código (E0.5.3):** `components/ds/Modal.tsx` e `ProgressBar.tsx`, usados por todo `DialogButton`, com a forma
  de cada largura em `lib/modal.ts`. A opção `fillPhone` abre qualquer tamanho na tela cheia da L4.2, com 16 de
  margem. Os modais ainda montados à mão ganham só a moldura, em `src/app/modals.css`.
- **No código (E0.5.4):** `components/ds/Confirmation.tsx`: `Confirmation` é a moldura (P, sem ×, `isDanger` para a
  destrutiva) e `ConfirmationForm`, o conteúdo, com `confirmationValue` para digitar. As regras do botão estão em
  `lib/confirmation.ts`. Os textos continuam os de antes; os do quadro entram com cada tela (L7 a L11).
- **No código (E0.5.5, UMR-151):** `components/ds/ModalForm.tsx`, usado por todo formulário que abre em modal. Os
  rótulos e bloqueios de cada estado estão em `lib/modal-form.ts`.
  - **Campos:** 16 px entre eles; enquanto envia, um `fieldset` trava todos de uma vez.
  - **Rótulo:** salvar vira "Salvando" e, depois de uma falha, "Tentar de novo". Os outros botões (Entrar,
    Transferir) mantêm o rótulo, com o indicador.
  - **Erro:** o alerta mostra a mensagem de hoje, e o foco volta no "Tentar de novo".
  - **Em página:** os formulários de quadro, link e pixel ficam como eram, com os botões no fim e sem rodapé.
  - **Chave de API criada:** alerta de aviso, a chave com o botão de copiar e "Fechar" no rodapé. Aparece uma vez só.
- **No código (E0.5.6, UMR-152):**
  - **Tela cheia** (`size="full"`): sessão, perfil da sessão, replay, visão expandida, funil e meta expandidos, páginas
    do mapa de calor e o seletor de componente do quadro. O × é só o do cabeçalho.
  - O seletor de componente é o único com botões: eles ficam no rodapé preso. No celular, as três colunas dele ficam uma
    embaixo da outra.
  - O replay de celular também abre em 1320, com o player no centro (antes, o modal encolhia para 900).
  - **2FA:** configurar G, códigos de backup M e desativar P. O exigido e os códigos são obrigatórios: sem × e sem saída.
    No opcional, Esc, × e clique fora fazem o mesmo que Cancelar.
- **No código (E0.6.11, UMR-165):**
  - o cabeçalho usa lados lógicos: nos idiomas da direita para a esquerda, o título fica na margem de sempre (24, ou 16
    com `fillPhone`) e o espaço do × passa para a esquerda, junto com ele;
  - na tela cheia com margem de 16 (`fillPhone`, da L4.2), o ícone do × fica a 2 px da margem, como no quadro: o botão
    continua com 32 px de área de toque.

## L3.3 · Menu, tooltip, popover e gaveta (aprovada)

`l3-3-menu-tooltip-gaveta-claro.png`, `l3-3-menu-tooltip-gaveta-escuro.png`

- **Menu:**
  - **Painel:** `raised` com borda, raio 10, recuo 4, largura mínima de 200 px.
  - **Item de menu:** 32 px, raio 6, recuo de 8 dos lados.
    - Variantes por tipo e estado: Padrão (Padrão, Hover e Desabilitado), Selecionado, Submenu (Padrão e Hover) e
      Destrutivo (Padrão e Hover, `error-bg`).
    - Propriedades: Ícone, Com ícone e Rótulo.
  - **Peças à parte:** título de seção (overline) e separador de 1 px.
  - **Exemplos:** menu do usuário com o submenu de tema aberto (alinhado ao item), troca de time e ações da linha.
  - **Hover e teclado:** o foco do teclado usa o mesmo realce do hover.
- **Tooltip:**
  - **Visual:** fundo `fg`, texto 12 px na cor da superfície, recuo 8/4, raio 6, sem seta.
  - **Posição:** a 8 px do gatilho: à direita na barra lateral recolhida, acima nos botões de ícone.
- **Popover genérico:**
  - **Visual:** `raised` com borda, raio 10, recuo 16, título, descrição e ações sm.
  - **Posição:** a 8 px do gatilho, alinhado à borda dele.
  - Seletor de período e filtros ficam na L4.
- **Gaveta:**
  - **Medidas:** abre pela esquerda, com 288 px ou 85% da tela (o que for menor), na altura toda.
  - **Cantos:** os da direita com raio 18.
  - **Cabeçalho:** título e ×.
  - **Comportamento:** sai pelo mesmo lado por onde entrou.
  - A navegação dentro dela fica na L5.
- **Ícones de menu (lucide):** Check, ChevronRight, User, Globe, Moon, LogOut, Pencil, Trash2, Users e Plus.

**No código (E0.5.2, UMR-148):**

- O visual está em `src/app/menus.css`, por cima do `Menu`, do `Tooltip`, do `Popover` e do `Sheet` do zen.
- O item destrutivo é um `MenuItem` com `data-variant="danger"`. Hoje só o "Sair" usa; o "Excluir" entra na E0.5.4.
- O menu vai até 320 px, ou até a largura livre da tela. Nome longo quebra linha em vez de ser cortado.
- Nenhum menu passa do espaço livre da tela, nem com altura no `style`. Para um menu mais baixo, use
  `--menu-max-height`, como o de idiomas.
- O submenu fica a 4 px do painel; tooltip e popover, a 8 px. O zen fixa 4 px, e o resto vem de margem no CSS: não passe
  `sideOffset` nas telas.
- O popover tem 320 px; `w-auto` deixa a largura por conta do conteúdo.
- O tooltip com seta (Jornadas) e o de fundo próprio (`bg-transparent`, no tráfego semanal) ficam fora da regra. O das
  anotações do gráfico zera fundo e recuo no CSS Module dele.
- A gaveta é o `MobileMenuButton`, com o título "Menu" e o × no cabeçalho.

`design.audit` nos seis quadros: 100, sem achados.
