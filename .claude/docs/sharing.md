# Compartilhamento (páginas públicas)

| URL | Arquivo | O que faz |
|---|---|---|
| `/share/{slug}/[[...path]]` | `share/[slug]/layout.tsx` (`ShareProvider`), `share/[slug]/[[...path]]/SharePage.tsx`, `ShareNav`, `ShareFooter`, `ShareBranding` | Share de **site**: `ShareNav` (240 px, ou 60 px recolhida, guardado em `share:navCollapsed`), menu no celular, `WebsiteHeader` sem ações e a página da seção. Share de **board**, **pixel** ou **link**: `BoardViewPage`, `PixelPage` ou `LinkPage` sem ações, com `ShareFooter` |

## Regras

- O share de site tem nome, seções liberadas (14 ids em `settings/constants.ts`, `SHARE_NAV_ITEMS`: overview, events, sessions, realtime, performance, compare, breakdown, goals, funnels, journeys, retention, utm, revenue, attribution), `allowFilter` (padrão verdadeiro) e tema (system, light ou dark).
- A URL pública é `{origin}{BASE_PATH}/share/{slug}`. O token vem de `/api/share/{slug}` e só vale para as seções e entidades do share.
- Um caminho para seção não liberada volta para a raiz do share. Com uma seção só, redireciona direto para ela. Se o 1º segmento do caminho for um domínio, ele é ignorado.
- O tema do share é forçado por `parameters.theme` (`initTheme`).
- Replays, heatmaps, segments, cohorts, errors e integrações **não são compartilháveis**. Em share não aparecem Add goal/funnel, excluir sessão nem replays no perfil, e o filtro some se `allowFilter === false`.
- Board, link e pixel usam o share simples (`components/share/Simple*`). O footer de marca branca só aparece com `whiteLabel`.
- Listar e criar shares exige acesso próprio do usuário logado.
- Em `/api/realtime/[websiteId]`, `city` e `region` só voltam para quem está logado e tem acesso próprio ao site (`canViewAuthenticatedWebsite`). Em link de site, os eventos voltam sem esses campos; em link de quadro, não voltam eventos (`canViewWebsiteSectionRows`). Quem está logado e usa um link sem ter acesso próprio também não recebe esses campos.
- **No fork, `/share/*` está atrás do Cloudflare Access**: só funciona para quem passa no Access, a menos que um caminho seja liberado (ver `CLOUDFLARE.md`).

## Mudança aprovada no redesign (L11.4, ainda não implementada)

Hoje um slug que não existe deixa a tela em branco (`ShareProvider` devolve `null`). A E8 troca isso pela página "Este link não existe mais". Layout em [`design/l11-configuracoes-admin-compartilhamento/`](../../design/l11-configuracoes-admin-compartilhamento/README.md#páginas-compartilhadas-l114).

## Testes existentes

`SharePage.test.tsx`, `SharesTable.test.tsx` e o teste de API `shares`.
