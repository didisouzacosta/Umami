# Sites: lista e configurações

## Telas

| URL | Arquivo | O que faz |
|---|---|---|
| `/websites` | `websites/WebsitesPage.tsx`, `WebsitesDataTable`, `WebsitesTable`, `WebsiteSparkline` | Lista os sites do usuário ou do time: busca, paginação, colunas Nome (`SiteIcon`), Domínio, Visitantes (7 dias) com o total ao lado do minigráfico, Criado e editar. Botão "Adicionar site" (modal). Visual da L7.1 desde a E3.1.1 (UMR-190) |
| `/websites/{id}/settings` (também `/settings/websites/{id}` e `/admin/websites/{id}`) | `settings/websites/[websiteId]/WebsiteSettingsPage.tsx` | Coluna de 768 px à esquerda (L7.2), com 24 px entre o cabeçalho e os cartões. Cabeçalho: `SiteIcon` de 40 px (`xlarge`), o nome (link para o painel do site) e o domínio, sem "voltar"; nome e domínio longos quebram a linha. Cartões na ordem Dados do site, Código de rastreamento, Mapas de calor, Compartilhar e Zona de perigo. Cada seção é dona do próprio `Panel`, e o `WebsiteSettings` só lista as seções. Moldura desde a E3.2.1 (UMR-193); o miolo de cada cartão muda na E3.2.2, E3.3, E3.4 e E3.5 |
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
- O Website ID é só leitura, com copiar. O tracking code usa `TRACKER_SCRIPT_NAME` (o primeiro nome) e `BASE_PATH`. O script vem de `getTrackingCode` (`src/lib/tracking-code.ts`) pelo hook `useTrackingCode`, o mesmo do modal "Adicionar site".
- Transferir: no contexto pessoal, para quem é dono ou manager de um time; no contexto de time, para o dono do time. Fica escondido no admin.
- Resetar e Excluir pedem a palavra digitada (`RESET` / `DELETE`). Depois de excluir, vai para `/websites`.
- Replay: será removido na UMI-43; no layout novo só há mapas de calor.
- Em produção, os mapas de calor não recebem dados enquanto `/recorder.js`, `/api/websites/{id}/recorder` e `/api/record` estiverem atrás do Access. A UMI-48 abre esses caminhos depois da UMI-43.
- Replay e heatmap: os switches salvam na hora, com rollback se der erro. Padrões: amostragem 0,15, máscara `moderate`, duração máxima de 300000 ms.
- Um site com `deletedAt` não renderiza.
- Shares do site: ver [`sharing.md`](sharing.md).

## Testes existentes

- Unitários: `SharesTable.test.tsx`, `components/shell/breadcrumb.test.ts` (rotas de configurações), `components/shell/website-nav.test.ts` (nenhum item ativo em configurações), `settings/websites/[websiteId]/website-settings.css.test.ts` (coluna, cabeçalho e `SiteIcon` xlarge), `lib/websites.test.ts` (permissões e estado da lista), `lib/table-cards.test.ts` (`getDisplayMode`), `lib/website-card.test.ts` (textos do cartão), `lib/tracking-code.test.ts` (`getTrackingCode`) e os testes de CSS do `SiteIcon`, do `CodeBlock` e do cartão (`websites/website-card.css.test.ts`).
