# L10 · Links, pixels, quadros e painel pessoal (FigCraft)

Os quadros da L10 (UMR-90) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 60000 (claro) e
x 80000 (escuro), y 138000 em diante:

- **L10.1 · Links e pixels** (UMR-130);
- **L10.2 · Lista, dados e compartilhamento dos quadros** (UMR-131);
- **L10.3 · Visualização do quadro e painel pessoal** (UMR-132);
- **L10.4 · Editor e escolha de componente** (UMR-133).

Os PNGs (escala 2) se chamam `l10-{1…4}-{estado}-{1440,768,375}-{claro,escuro}.png`. Cada estado existe nos três
tamanhos, com exceção de "Ajustar largura" (só 1440) e "Menu do quadro" (só 375). As decisões do grooming estão na UMR-90.

Rotas, API, queries e estado na URL ficam iguais. Os quadros usam só sites, endereços, slugs e links de exemplo. A busca
sem resultado é a mesma da lista de sites (L7.1), e a visão expandida dos painéis é a da L8.2.

## Mudanças de função aprovadas

1. **Altura da linha:** sai do editor, porque a visualização já ignorava o valor salvo. A linha acompanha o conteúdo. A
   largura das colunas continua ajustável.
2. **Ações do editor sempre visíveis:** uma barra por linha (subir, descer, adicionar coluna, remover) e, no topo de cada
   componente, editar e remover. Hoje só aparecem no hover, o que não funciona no toque.
3. **Componente em dois passos:** primeiro a lista por grupos, depois a configuração com a prévia ao lado. Hoje tudo fica
   em três colunas. "Trocar" volta para a lista.
4. **Cancelar** pergunta "Descartar alterações?" só quando algo mudou.
5. **Sem permissão:** "Editar layout", configurações, duplicar, adicionar e excluir somem para quem só pode ver.
6. **Aviso ao lado do slug:** trocar o slug (link) ou gerar outro endereço (pixel) faz o antigo parar de funcionar.
7. **Quadro no tablet e no celular:** em 768, no máximo dois componentes por linha, com a mesma largura, e o terceiro
   ocupa a linha toda. Em 375, um abaixo do outro. Hoje a linha rola para o lado. O ajuste de largura só existe no desktop.

## Regras de todas as telas

- **Nada cortado em 375** e nenhuma rolagem para o lado. As tabelas viram cartões.
- **O período nunca divide a linha com o título no tablet** (pedido de 2026-12-14): em 768 ele fica na linha do filtro, à
  direita. Em 1440 fica à direita do título e, em 375, numa linha só dele.
- **Dica do gráfico** só no hover, por isso só aparece nos quadros de 1440.
- **Vazios que orientam** e têm o botão de criar. Ele só aparece para quem pode usá-lo. **Carregando** usa skeleton.

## Links e pixels (L10.1)

- As duas áreas têm o mesmo desenho. O link tem a URL de destino e o slug editável; o pixel só gera outro endereço.
- **Lista em 768:** o endereço aparece curto (`/q/…`, `/p/…`), com o destino embaixo. Em 1440 e 375 aparece inteiro.
- **Análise:** 3 métricas, gráfico, Fontes, Ambiente, mapa e Localização. Sem dimensões de página e sem "Todo o período".
- **Configurações:** dados e compartilhamento numa coluna de 768 px. O compartilhamento tem nome, tema e filtros.
- `/q` e `/p` continuam atrás do Cloudflare Access. Abrir esses caminhos está fora do escopo.

## Quadros (L10.2 e L10.3)

- **Lista:** nome, descrição, tipo e criado. As ações são editar layout (lápis), configurações e excluir.
- **Tipo do quadro** só é escolhido na criação. Depois aparece como texto.
- **Cabeçalho:** ícone, nome, descrição e, quando o quadro é de uma fonte só, o site, link ou pixel dele. Em 375,
  configurações e duplicar ficam no menu de reticências.
- **Selo da fonte** em cada componente: só no quadro misto e no painel pessoal.
  - **No código (E0.6.11, UMR-165):** 16 entre o título e o selo. O selo fica numa linha só e quem quebra é o título; um
    nome que não cabe na largura ganha reticências, com o nome inteiro no título.
- **Item que não existe mais:** o componente avisa e diz o que fazer.

## Painel pessoal (L10.3)

- O mesmo desenho do quadro, sem descrição, configurações e duplicar. "Painel" é o nome só desta tela.

## Editor (L10.4)

- **Salvar e Cancelar** no cabeçalho; em 375, lado a lado, na largura toda.
- **Largura:** o pegador fica entre as colunas. Durante o ajuste ele vira uma linha na cor de destaque, com as duas
  porcentagens.
- **Coluna vazia:** borda tracejada e "Escolher componente". A lixeira só aparece quando a linha tem outra coluna.
- **Escolher componente:** 18 componentes em 7 grupos. No quadro misto, primeiro vêm o tipo e o item. Links e pixels
  aceitam só 5. Em 375, a lista e a configuração ocupam a tela inteira.
- **Sem meta ou funil salvo:** o campo explica onde criar, e "Adicionar" fica desabilitado.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Botão do editor | "Design" | "Editar layout" |
| Dados do link, pixel e quadro | "Editar" | "Configurações" |
| Tipo | "Tipo de painel" | "Tipo de quadro" |
| Tipo na lista | "Mixed", "Website" (fixos) | "Misto", "Site", "Link", "Pixel" |
| Links vazio | "Nenhum dado disponível" | "Crie seu primeiro link", "Um link curto leva ao destino que você escolher e conta cada visita." |
| Pixels vazio | "Nenhum dado disponível" | "Crie seu primeiro pixel" e a frase que explica |
| Quadros vazio | "Nenhum dado disponível" | "Crie seu primeiro quadro" e a frase; sem permissão, "Nenhum quadro ainda" |
| Slug do link | nada | "Se você trocar o slug, o endereço antigo para de funcionar." |
| Endereço do pixel | nada | "Se você gerar outro endereço, o antigo para de contar." |
| Duplicar | "Clone" e "… copy" (fixos) | "Duplicar", "… (cópia)" |
| Quadro sem componente | nada | "Este quadro está vazio", "Edite o layout para escolher os gráficos e as tabelas que aparecem aqui." |
| Painel vazio | "Seu painel está vazio. Clique em Design…" | "Monte o seu painel" e a frase que explica |
| Item indisponível | "Selected item is no longer available." (fixo) | "Este pixel não existe mais.", "Edite o layout para escolher outro ou remover o componente." |
| Editor | "Move row up", "Add column", "Remove row" etc. (fixos) | "Subir linha", "Descer linha", "Adicionar coluna", "Remover linha", "Adicionar linha" |
| Cabeçalho do editor | nada | "Nada muda para quem vê até você salvar." |
| Componentes e grupos | nomes em inglês (fixos no registro) | os nomes e as frases da lista da L10.4 |
| Meta ou funil sem opção | "No saved items found." (fixo) | "Nenhuma meta salva" e onde criar |
| Cancelar com mudanças | nada | "Descartar alterações?", "Continuar editando", "Descartar" |
| Excluir | "Tem certeza de que deseja excluir…?" | "Excluir o link?" (e os equivalentes) e a consequência |
