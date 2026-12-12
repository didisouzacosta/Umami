# L12 · Conexões: MCP, SDKs e API (FigCraft)

Os quadros da L12 (UMR-108) estão em `design/umami-redesign.figcraft`, à direita dos quadros da L5 (x 32000 em diante):

- **L12 · Componentes de conexões** (UMR-109);
- **L12.1 · Sidebar de Configurações**, **L12.1 · MCP · 1440 / 768 / 375** e **L12.1 · MCP · Estados e abas**
  (UMR-109);
- **L12.2 · SDKs · 1440 / 768 / 375** (UMR-110);
- **L12.3 · API · 1440 / 768 / 375** (UMR-111).

Cada quadro tem a versão Escuro, 4000 px à direita, com as mesmas instâncias no modo Escuro das variáveis. As
decisões do grooming estão na UMR-108. A implementação é a UMI-30 (UMI-31 a 37).

Tudo aqui é desenho. Nenhuma chave real aparece nos quadros: as chaves são `umami_xxxx…`, o ID do site é
`a1b2c3d4-0000-4000-8000-000000000000` e o domínio é `analytics.exemplo.com.br`.

## Navegação

`l12-1-sidebar-{claro,escuro}.png`

- **Configurações** ganha o grupo **Conexões**, abaixo do grupo atual, com quatro itens:
  1. **Chaves de API**, a mesma página e a mesma URL de hoje;
  2. **MCP**, em `/settings/connections/mcp`;
  3. **SDKs**;
  4. **API**.
- **Chaves de API vem primeiro** (pedido do dono depois do grooming), porque a mesma chave serve ao MCP e à API.
- **Ícones novos (lucide):** `bot` (MCP), `code` (SDKs), `braces` (API), `copy`, `check`, `plus` e `download`. Na
  implementação, rode `node cloudflare/stubs/generate-lucide-react.mjs`.

## Componentes

`l12-componentes-{claro,escuro}.png`

- **Valor copiável:** valor em fonte mono numa linha, cortado com reticências, e o botão de copiar. No celular, a URL
  quebra linha e aparece inteira.
  - Variantes **Padrão** e **Copiado**, com o ícone de check em `success`.
- **Bloco de código:** cabeçalho com a linguagem (`caption`) e o botão de copiar, e o corpo em mono sobre `subtle`.
  - **No celular**, o código quebra linha e aparece inteiro. O botão de copiar leva o texto sem as quebras.
- **Passo de conexão:** número num círculo `accent-subtle`, título e descrição opcional.

## L12.1 · MCP

`l12-1-mcp-{1440,768,375}-{claro,escuro}.png`, `l12-1-estados-e-abas-{claro,escuro}.png`

- **PageHeader:** "MCP", a descrição ("as IAs só leem") e o selo **Ligado** ou **Desligado**.
- **Passo 1 · Gerar uma chave para o MCP:**
  - **sem chave:** só o botão "Gerar chave", e o passo 2 avisa que depende do passo 1;
  - **chave criada:** alerta de sucesso com o nome "MCP · {cliente}" e o aviso de que ela não aparece de novo.
- **Passo 2 · Conectar a sua IA:** abas Claude, Claude Code, Cursor, VS Code e Outros.
  - **Claude:** URL do servidor e chave, cada uma com copiar; "Abrir Conectores do Claude" (link externo) e três passos.
  - **Claude Code:** o comando `claude mcp add --transport http …` com o cabeçalho `Authorization`, e a dica do `/mcp`.
  - **Cursor e VS Code:** botão de um clique ("Adicionar ao …") e o alerta de que a chave vai dentro do link.
  - **Outros:** a URL e o JSON com `mcpServers`.
  - **No celular**, as abas viram um Select de largura toda, porque as cinco não cabem.
- **O que a IA consegue ver:** as 23 ferramentas, só de leitura, em dez grupos (tags) e três exemplos de pergunta.
- **Desligado:** com o `MCP_ENABLED` desligado, a página mostra o alerta de aviso e esconde os passos.

## L12.2 · SDKs

`l12-2-sdks-{1440,768,375}-{claro,escuro}.png`

- **PageHeader:** "SDKs", a descrição e o seletor de site, à direita (embaixo, no celular). O ID do site escolhido
  preenche todos os códigos.
- **Site:** o `<script>` do `script.js`, a tabela de opções (`data-domains`, `data-exclude-search`, `data-tag`) e os
  eventos (`data-umami-event` e `umami.track`).
- **Node.js:** `npm install @umami/node`, o exemplo com `umami.init` e `umami.track`, e o link da documentação.
- **Apps iOS e Android:** sem SDK oficial; o app manda `POST /api/send`.
  - Controle segmentado Swift e Kotlin, com o exemplo em Swift aberto.
  - Alerta: sem User-Agent de navegador, o Umami trata o pedido como robô e descarta o evento.

## L12.3 · API

`l12-3-api-{1440,768,375}-{claro,escuro}.png`

- **Endereço base:** `…/api` com copiar.
- **Autenticação:**
  - o cabeçalho `Authorization: Bearer …`;
  - o botão "Criar chave em Chaves de API";
  - as rotas que não aceitam chave, em tags: `/api/me/sessions`, `/api/me/api-keys`, `/api/2fa`, `/api/auth`,
    `/api/users` e `/api/admin`.
- **Primeiro pedido:** `curl` em `/api/websites` e a resposta em JSON.
- **Rotas mais usadas:** método (selo Info para GET e Accent para POST, numa coluna de 48 px), caminho em mono e
  descrição. `POST /api/send` aparece como a única rota que não usa chave.
- **Mais recursos:** baixar o `openapi.json`, `@umami/api-client` e a documentação oficial. Sem Swagger.
