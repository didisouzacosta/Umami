# Sites: lista e configurações

## Telas

| URL | Arquivo | O que faz |
|---|---|---|
| `/websites` | `websites/WebsitesPage.tsx`, `WebsitesDataTable`, `WebsitesTable`, `WebsiteSparkline` | Lista os sites do usuário ou do time: busca, paginação, colunas Nome (`SiteIcon`), Domínio, Visitantes (7 dias) com o total ao lado do minigráfico, Criado e editar. Botão "Adicionar site" (modal). Visual da L7.1 desde a E3.1.1 (UMR-190) |
| `/websites/{id}/settings` (também `/settings/websites/{id}` e `/admin/websites/{id}`) | `settings/websites/[websiteId]/WebsiteSettingsPage.tsx` | Coluna de 768 px à esquerda (L7.2), com 24 px entre o cabeçalho e os cartões. Cabeçalho: `SiteIcon` de 40 px (`xlarge`), o nome (link para o painel do site) e o domínio, sem "voltar"; nome e domínio longos quebram a linha. Cartões na ordem Dados do site, Código de rastreamento, Mapas de calor, Compartilhar e Zona de perigo. Cada seção é dona do próprio `Panel`, e o `WebsiteSettings` só lista as seções. Moldura desde a E3.2.1 (UMR-193); cartões novos: Dados do site e Código (E3.2.2), Mapas de calor (E3.3.1) e Zona de perigo (E3.5.1). Compartilhar segue no visual antigo até a E3.4 |
| `/settings/websites/{id}` e `/admin/websites/{id}` | o mesmo `WebsiteSettingsPage` | Mesmas configurações (no admin, Transferir fica escondido) |

O cabeçalho de todo `/websites/{id}/*` é o `WebsiteHeader`: título com favicon, `ActiveUsers` (visitantes ao vivo, link para Realtime) e o botão "Edit" (vai para as configurações; escondido em `/settings`).

## Regras

- Em configurações do site, o breadcrumb termina em "Configurações" (`labels.settings`): `isWebsiteSettingsPath` reconhece as três rotas, com ou sem `/teams/{id}`, e o `getPageCrumb` usa o rótulo (`src/components/shell/breadcrumb.ts`). Em 375 aparece só "Configurações".
- Nas três rotas de configurações, a sidebar é a do site, sem item ativo (`getWebsiteNavSelectedKey`).
- O domínio é validado por `DOMAIN_REGEX` (aceita hostname de rótulo único) e mostrado com punycode decodificado.
- "Adicionar site" só para quem não é view-only (global, e no time ≠ `team-view-only`). As regras estão em `src/lib/websites.ts`: `canAddWebsite` e `canEditWebsites` (iguais às de antes) e `getWebsiteListState` (estado da lista). Caso herdado e mantido: num time, quem é view-only global e membro comum vê o lápis, mas não vê "Adicionar site". A checagem de papel no time usa a lista paginada de membros (defeito conhecido, UMI-47).
- Toda lista abre em tabela a partir de 768 px; abaixo disso, só cartões. A escolha guardada continua valendo (`getDisplayMode` em `src/lib/table-cards.ts`, regra global do `DataGrid`).
- O botão "Adicionar site" fica no cabeçalho em todos os estados, menos no vazio inicial (sem busca e sem nenhum site): ali o próprio vazio traz o botão, com "Adicione seu primeiro site" e a frase do código de rastreamento. Sem permissão, não aparece botão nenhum. `/settings/websites` mantém o vazio genérico. Busca sem resultado mostra só "Nenhum resultado encontrado.".
- `SiteIcon` (`src/components/ds`) mostra o favicon; quando a imagem falha, no `privateMode` ou sem hostname, mostra a inicial do nome.
- O total ao lado do minigráfico (`WebsiteSparkline` com `showTotal`) só aparece na lista de sites; links e pixels ficam como estão até a E6.
- Depois de salvar, o modal "Adicionar site" mostra o código de rastreamento para todo mundo, sem toast (E3.1.3, UMR-192, mudança de função aprovada na L7): "<Nome> foi adicionado. Cole este código no `<head>`…", o `CodeBlock`, "Fechar" e "Copiar". "Copiar" vira "Copiado" por 2 s. A lista atualiza (`touch('websites')` e `onSave`) quando o modal fecha, e não ao salvar: no estado vazio, o botão é o do "Adicione seu primeiro site", e atualizar antes tirava o modal da tela.
- Em cartões (abaixo de 768, ou por escolha), cada site é um `WebsiteCard` (E3.1.2, UMR-191): `SiteIcon`, nome e domínio, lápis (com `aria-label`), "N visitantes em 7 dias" com plural e milhar no idioma, "Criado há …" e o minigráfico. A `DataTable` do ds recebe `renderCard`, e o `DataGrid` recebe `cardSkeleton`. A grade (`CardGrid`, por container query) tem 1, 2 e 3 colunas, e o último item sozinho ocupa a linha toda. `/settings/websites` e admin › usuário › Sites herdam o cartão.
- Cartão "Dados do site" (E3.2.2, UMR-194): Nome e Domínio lado a lado quando o cartão passa de 480 px, um embaixo do outro abaixo disso; "Salvar" à direita, com o estado salvando do modal; o envio continua sendo os valores do formulário sem o `shareId` (`getWebsiteUpdateData`, `src/lib/website-settings.ts`), com o toast "Salvo". O código de rastreamento fica no `CodeBlock`, com o `CopyButton` no cabeçalho.
- O Website ID é só leitura, em mono 12 com reticências, com copiar. O tracking code usa `TRACKER_SCRIPT_NAME` (o primeiro nome) e `BASE_PATH`. O script vem de `getTrackingCode` (`src/lib/tracking-code.ts`) pelo hook `useTrackingCode`, o mesmo do modal "Adicionar site".
- Zona de perigo (último cartão das configurações do site, `WebsiteData`, E3.5.1, UMR-196): Transferir, Redefinir e Excluir em linhas `ActionRow` dentro de `ActionRows` (`components/ds`), com divisória entre elas.
  - Transferir: escondido no admin; fora de equipe, habilitado para quem é proprietário ou gerente de alguma equipe; na equipe, só para o proprietário dela. Desabilitado, mostra o motivo ("Só quem é proprietário ou gerente de uma equipe pode transferir o site." ou "Só o proprietário da equipe pode transferir o site."); enquanto as equipes carregam, fica desabilitado com a descrição de sempre.
  - A regra é o `getTransferState`; as equipes de destino vêm do `getTransferTeams` (`src/lib/website-transfer.ts`), que o `WebsiteTransferForm` usa. Site pessoal: a pessoa escolhe a equipe. Site de equipe: vai para a conta da pessoa.
- Redefinir e Excluir aparecem para todos que abrem as configurações; é a API que barra (`canUpdateWebsite`/`canDeleteWebsite`), e a UMI-49 avalia esconder.
  - Pedem a palavra exata `RESET` / `DELETE`, igual em qualquer idioma.
  - Depois de excluir ou transferir, vai para `renderUrl('/websites')`; no admin, isso cai em `/websites` (UMI-49).
  - Só a 1ª página de equipes conta para o Transferir (UMI-49, mesmo tipo da UMI-47).
- Mapas de calor (cartão em `WebsiteReplaySettings`, E3.3.1, UMR-195): só a chave, a amostragem em porcentagem (gravada em fração, padrão 0,15) e o código do `recorder.js`, que só aparece com a chave ligada. A chave grava na hora e volta ao valor anterior se a API falhar; erro da API aparece num `Alert` dentro do cartão. A lógica está em `src/lib/heatmap-settings.ts`.
- Replay: sai na UMI-43. Até lá, a tela só esconde os controles; todo envio preserva os campos de replay já gravados (a API mescla o `replayConfig`; padrões de replay: amostragem 0,15, máscara `moderate`, 300000 ms).
- Em produção, os mapas de calor não recebem dados enquanto `/recorder.js`, `/api/websites/{id}/recorder` e `/api/record` estiverem atrás do Access. A UMI-48 abre esses caminhos depois da UMI-43.
- Um site com `deletedAt` não renderiza.
- Shares do site: ver [`sharing.md`](sharing.md).

## Testes existentes

- Unitários: `SharesTable.test.tsx`, `lib/website-settings.test.ts` (envio do cartão Dados do site), `settings/website-settings-cards.css.test.ts`, `settings/website-settings-messages.test.ts` (`message.tracking-code-head` formata nos 54 idiomas, com o `''head''` escapado para o ICU), `lib/heatmap-settings.test.ts` (amostragem, corpo do envio, rollback), `settings/heatmap-settings.css.test.ts`, `lib/website-transfer.test.ts` (`getTransferState` nos contextos pessoal, de equipe e de admin; `getTransferTeams`), `components/ds/action-row.css.test.ts`, `components/shell/breadcrumb.test.ts` (rotas de configurações), `components/shell/website-nav.test.ts` (nenhum item ativo em configurações), `settings/websites/[websiteId]/website-settings.css.test.ts` (coluna, cabeçalho e `SiteIcon` xlarge), `lib/websites.test.ts` (permissões e estado da lista), `lib/table-cards.test.ts` (`getDisplayMode`), `lib/website-card.test.ts` (textos do cartão), `lib/tracking-code.test.ts` (`getTrackingCode`) e os testes de CSS do `SiteIcon`, do `CodeBlock` e do cartão (`websites/website-card.css.test.ts`).
