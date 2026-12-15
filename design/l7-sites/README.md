# L7 · Sites e configurações do site (FigCraft)

Os quadros da L7 (UMR-87) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 60000 (claro) e
x 80000 (escuro):

- **L7 · Componentes de sites** e **L7 · Componentes de configurações**;
- **L7.1 · Lista de sites e "Adicionar site"** (UMR-116): tabela, cartões, carregando, vazio, vazio sem permissão,
  busca sem resultado e o modal (preencher, domínio inválido, salvando e código);
- **L7.2 · Configurações do site** (UMR-117): mapas de calor desligados e ligados;
- **L7.3 · Compartilhamento e zona de perigo** (UMR-118): novo link, editar link, excluir link, transferir, redefinir e
  excluir o site.

Cada estado existe em 1440, 768 e 375, claro e escuro (a tabela não existe em 375). Os PNGs (escala 2) se chamam
`l7-{1,2,3}-{estado}-{1440,768,375}-{claro,escuro}.png`. As decisões do grooming estão na UMR-87. Aprovado pelo dono em
2026-12-12.

Tudo aqui é desenho: rotas, API, permissões e coleta ficam iguais. Os quadros usam só domínios `exemplo` e o ID
`00000000-0000-0000-0000-000000000000`.

## Lista de sites

- **Tabela** é o padrão em 768 px ou mais, com a troca para cartões ao lado da busca. Em 375, só cartões.
- Colunas: Nome (com favicon), Domínio, Visitantes nos últimos 7 dias (minigráfico), Criado e editar.
- **Vazio:** ícone, título e um único botão "Adicionar site"; o botão do cabeçalho some. Quem só tem leitura não vê
  botão nenhum.
- **Busca sem resultado:** só a mensagem, com a busca ainda visível.

## "Adicionar site" (mudança de função aprovada)

Depois de salvar, **o mesmo modal mostra o código de rastreamento**, com "Copiar" e "Fechar". Hoje isso só existe na
versão Cloud (`WebsiteAddButton.tsx`). A implementação é da E3.1 (UMR-15). A lista continua sendo atualizada como hoje.

## Configurações do site

- Página única, coluna de 768 px à esquerda, 24 px entre os cartões, sem abas e com a mesma URL. A sidebar é a do site,
  sem item ativo.
- **Cabeçalho:** favicon, nome (leva ao painel do site) e domínio. O breadcrumb substitui o link "voltar".
- **Ordem:** Dados do site, Código de rastreamento, Mapas de calor, Compartilhar, Zona de perigo.
- **Mapas de calor:** a chave fica ao lado do título e grava na hora, como hoje. A amostragem e o código do gravador
  (`recorder.js`) só aparecem com a chave ligada. "Salvar" grava as opções. O replay saiu em 2026-12-14 (código: UMI-43).
- **Taxa de amostragem:** mostrada em porcentagem (15%). O valor gravado continua em fração (0,15).
- **Compartilhar:** linhas com abrir, copiar, editar e excluir; em 375, cada link vira um cartão.
- **Zona de perigo:** cartão próprio, com borda neutra. Redefinir e Excluir usam o botão de perigo. Transferir
  desabilitado explica o motivo no próprio texto.

## Diálogos

- O formulário de link tem 600 px (tela cheia em 375) e as seções em duas colunas. "Salvar" fica desabilitado sem nome ou
  sem nenhuma seção marcada. Na edição, o link copiável vem primeiro.
- As confirmações têm 400 px e viram painel inferior em 375.
- `RESET` e `DELETE` continuam sendo as palavras digitadas, em qualquer idioma. O botão só libera com a palavra certa.
- Transferir mostra aqui a escolha do time. Quando o site é de um time, a tela pergunta "Transferir este site para sua
  conta?", sem o select, como hoje.
- **Quem transfere (igual a hoje):** site pessoal, quem é dono ou gerente de pelo menos um time; site de time, só o dono
  do time. O texto do botão desabilitado acompanha o caso. No admin, a linha Transferir não aparece.

## Componentes novos

- **Lista:** Minigráfico (Variando, Outra semana, Sem visitas, Carregando), Linha de site e Cartão de site (Padrão e
  Hover, mais os de carregando) e Cabeçalho da tabela de sites.
- **Configurações:** Linha de compartilhamento (Padrão e Hover) e Cartão de compartilhamento.
- O Slider passa a esticar com a coluna. Nas telas ele é uma cópia solta do componente, porque o FigCraft não deixa mudar
  a posição do pegador dentro da instância.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Vazio da lista | sem texto próprio | "Adicione seu primeiro site" |
| Amostragem | "Heatmap sample rate" | "Taxa de amostragem" |
| Código do gravador | "Código de replay da sessão" | "Código dos mapas de calor", "Cole no <head> do site, junto com o código de rastreamento." |
| Links de compartilhamento | sem descrição | "Quem tem o link e passa pelo Cloudflare Access vê as estatísticas, sem precisar de conta no Umami." |
| Transferir desabilitado | sem explicação | Site pessoal: "Só quem é dono ou gerente de um time pode transferir o site." Site de time: "Só o dono do time pode transferir o site." |

O termo continua "Código de rastreamento", o que o app já usa. As demais descrições curtas dos quadros também entram
como mensagens novas.

## No código (E3.1, UMR-15)

- **E3.1.1 · Lista de sites (UMR-190):** `WebsitesPage` e `WebsitesTable` seguem
  `l7-1-{tabela,carregando,vazio,vazio-sem-permissao,busca-sem-resultado}`. A coluna Nome usa 1fr abaixo de 1024 e 2fr
  acima; a do gráfico tem 176 px e a de criação, 136 px. O esqueleto de cartões em 375 ainda é o genérico (93,85% no
  escuro); o do cartão de site vem com a E3.1.2 (UMR-191). Os outros pares ficaram entre 96,54% e 99,74%.
- **E3.1.2 · Cartão de site (UMR-191):** `WebsiteCard` segue `l7-1-cartoes` e o "Cartão de site" dos componentes:
  `SiteIcon` de 32, minigráfico de 88 × 24 e hover com `--zen-border-strong`. A grade (`ds/CardGrid.module.css`) tem
  1 coluna, 2 a partir de 616 px e 3 a partir de 932 px de contêiner. O `SiteCardSkeleton` levou o
  `l7-1-carregando-375` escuro de 93,85% a 99,85%. Na comparação, a linha de ordenação fica escondida, porque os
  quadros não a mostram. Ficaram de fora: a busca usa 16 px no celular (o quadro usa 14), o PageBody usa 24 de topo
  em 768 (o quadro usa 32), e o date-fns escreve "cerca de 1 ano" onde o quadro diz "1 ano".
- **E3.1.3 · Modal "Adicionar site" (UMR-192):** `WebsiteAddButton` segue
  `l7-1-adicionar{,-dominio-invalido,-salvando,-codigo}`. O formulário é P (400) e o código é M (600); em 375 os dois
  viram painel inferior, com os botões lado a lado. `CodeBlock` (`components/ds`): cabeçalho de 32 com a linguagem
  em caption `fg-subtle`, corpo mono 12/16 sobre `subtle`, borda e raio de cartão, quebra de linha em qualquer
  ponto, e uma ação opcional para o copiar da L12. Pares entre 95,82% e 99,08%.
- **E3.2.1 · Moldura das configurações do site (UMR-193):** `WebsiteSettingsPage` com coluna de 768 px
  (`--ds-layout-form`) à esquerda e 24 px entre o cabeçalho e os cartões; cada seção é dona do próprio `Panel`.
  Cabeçalho com `SiteIcon` de 40 px (tamanho `xlarge`: raio 8, inicial em heading-m, favicon de 24), 12 px até o nome
  (heading-xl, link para o painel) e o domínio em body, em fg-muted. Breadcrumb terminando em "Configurações" e
  sidebar sem item ativo nas três rotas. Comparação contra `l7-2-configuracoes-desligado`, do topo até a borda do
  primeiro cartão (`crop` da tela `configuracoes`, rota `/settings/websites/{id}`): 375 99,20% / 99,21%, 768
  97,88% / 96,80%, 1440 99,47% / 99,47% (claro / escuro). Ficou de fora: em 768 o quadro tem 32 px de topo e o
  `PageBody` dá 24.
- **Título dos cartões (decisão do dono, 2026-12-15):** o `Panel` segue o heading-s da L2 (14/20); os quadros da L7.2
  usam heading-m (16/24), então o resto de cada cartão fica 4 px mais alto que no quadro.
- **E3.2.2 · Cartões "Dados do site" e "Código de rastreamento" (UMR-194):** campos em `WebsiteSettingsCards.module.css`,
  grade de 1 coluna que vira 2 a partir de 480 px de cartão (container query); ID em mono caption com reticências; o
  copiar do código fica 8 px mais perto da borda, alinhado ao do ID; o salvando reaproveita `ModalFormFields` e
  `ModalFormButtons`. Comparação `configuracoes-cartoes` (topo até o fim do segundo cartão): 375 95,88% / 94,97%
  (aceito pelo dono, pelo título), 768 96,72% / 95,23%, 1440 98,39% / 97,78%. Ficaram de fora: rótulos do zen em
  seminegrito 13 (o quadro usa regular 14), campos de 16 px no celular e a quebra de linha do script.
- **E3.3.1 · Cartão "Mapas de calor" (UMR-195):** telas `mapas-desligado` e `mapas-ligado` comparam só o cartão
  (`[data-test='panel-heatmaps']`). Textos de apoio em body-s 13/18; slider 6 px abaixo do rótulo; código com
  `word-break: break-all` só neste cartão (o `CodeBlock` não muda); erros da API num `Alert` dentro do cartão.
  Desligado 96,12/95,06 (375), 98,10/97,02 (768), 98,22/97,13 (1440); ligado 96,79/96,82, 97,83/97,84, 97,90/97,91.
- **E3.5.1 · Cartão "Zona de perigo" (UMR-196):** `ActionRows` e `ActionRow` (`components/ds`): título heading-s e
  descrição body-s `fg-muted`, 2 px entre eles; 16 px acima e abaixo de cada linha, divisória de 1 px em `border`; a
  partir de 768 o botão fica à direita, a 16 px do texto, e abaixo disso desce 12 px e ocupa a largura toda.
  Transferir em `outline`, Redefinir e Excluir em `danger`. Comparação recortada (tela `zona-de-perigo`) com os 4 px
  do título compensados: 375 99,05/99,06, 768 99,23/99,24, 1440 99,28/99,28 (sem compensar, 92,23% a 97,05%).
  Ficou de fora: o quadro diz "dono … de um time", e o app diz "proprietário … de uma equipe".
- **E3.4.1 · Cartão "Compartilhar" e linha de link (UMR-197, PR 145):** o vazio e o cartão contra
  `l7-2-configuracoes-desligado-*` (99,30% a 99,43%); a lista com o modal de excluir contra
  `l7-3-compartilhar-excluir-{768,1440}-*`, recortando o cartão (98,02% a 98,56%); o "Cartão de compartilhamento" e a
  "Linha de compartilhamento" contra `l7-2-componentes-*` (96,61% a 96,83%). Os 4 px do título do `Panel` foram
  compensados no vazio de 768 e 1440 e na lista (sem compensar, o vazio dá 97,6% a 98,6%). Ficou de fora: a lixeira do
  lucide tem linhas internas que o quadro não desenha.
- **E3.5.2 · Diálogos de transferir, redefinir e excluir (UMR-198, PR 144):** os textos do quadro nos três diálogos,
  com "equipe" no lugar de "time"; a moldura da E0.5 não mudou. A mensagem do Transferir fica em `fg-muted` e o select
  tem o rótulo "Equipe". As telas `transferir`, `redefinir` e `excluir` recortam só o diálogo
  (`[data-slot="modal-panel"]`), alinhado pelo centro em 768 e 1440 e por baixo em 375. Transferir 95,92/95,89 (375),
  98,35/98,39 (768), 98,35/98,38 (1440); Redefinir 96,55/96,52, 99,23/99,84, 99,81/99,25; Excluir 96,49/96,50,
  99,69/99,71, 99,69/99,72. Ficou de fora: o rótulo do zen em seminegrito 13 (o quadro usa regular 14).
- **E3.4.2 · Diálogos do link: formulário e exclusão (UMR-199, PR 147):** `ShareEditForm` de 600 px, com Tema e
  Filtros e as seções em duas colunas; em 375 o link novo abre em tela cheia (`fillPhone` no `WebsiteShareForm`).
  `ThemeModeSelector` segmentado com texto em todo o app (250 px nas Preferências até a E7.1). Novo 97,06/97,05 (375),
  98,77/98,77 (768), 98,77/98,76 (1440); editar 96,36/96,36, 98,57/98,66, 98,57/98,66; excluir 97,30/97,32,
  99,60/99,63, 99,60/99,64 (claro/escuro). Ficaram de fora: o modal em tela cheia usa padding de 16 (o quadro, 24); os
  rótulos do zen em seminegrito 13 (o quadro, regular 14); o pt-BR diz "Tipos de eventos" onde o quadro diz "Eventos";
  o link não cresce no Firefox, que não tem `field-sizing`.
