# Sites: lista e configurações

## Telas

| URL | Arquivo | O que faz |
|---|---|---|
| `/websites` | `websites/WebsitesPage.tsx`, `WebsitesDataTable`, `WebsitesTable`, `WebsiteSparkline` | Lista os sites do usuário ou do time: busca, paginação, colunas Nome (favicon), Domínio, Visitantes 7d (sparkline), Criado e editar. Botão "Add website" (modal) |
| `/websites/{id}/settings` | `settings/websites/[websiteId]/WebsiteSettingsPage.tsx` | Coluna de 800 px com o painel de edição (ID com copiar, nome, domínio), o tracking code, as configurações de replay e heatmap, os shares (`WebsiteShareForm`, `SharesTable`) e Dados (Transferir, Resetar, Excluir) |
| `/settings/websites/{id}` e `/admin/websites/{id}` | o mesmo `WebsiteSettingsPage` | Mesmas configurações (no admin, Transferir fica escondido) |

O cabeçalho de todo `/websites/{id}/*` é o `WebsiteHeader`: título com favicon, `ActiveUsers` (visitantes ao vivo, link para Realtime) e o botão "Edit" (vai para as configurações; escondido em `/settings`).

## Regras

- O domínio é validado por `DOMAIN_REGEX` (aceita hostname de rótulo único) e mostrado com punycode decodificado.
- "Add website" só para quem não é view-only (global, e no time ≠ `team-view-only`).
- O Website ID é só leitura, com copiar. O tracking code usa `TRACKER_SCRIPT_NAME` (o primeiro nome) e `BASE_PATH`.
- Transferir: no contexto pessoal, para quem é dono ou manager de um time; no contexto de time, para o dono do time. Fica escondido no admin.
- Resetar e Excluir pedem a palavra digitada (`RESET` / `DELETE`). Depois de excluir, vai para `/websites`.
- Replay e heatmap: os switches salvam na hora, com rollback se der erro. Padrões: amostragem 0,15, máscara `moderate`, duração máxima de 300000 ms.
- Um site com `deletedAt` não renderiza.
- Shares do site: ver [`sharing.md`](sharing.md).

## Testes existentes

- E2E: `tests/e2e/website.spec.ts` (criar, editar e excluir), com `data-test` `input-name`, `input-domain`, `text-field-websiteId`, `button-delete`, `link-button-edit` e `link-button-delete`.
- Unitário: `SharesTable.test.tsx`.
