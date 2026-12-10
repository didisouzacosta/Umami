# E0.1 · Estado atual (antes do redesign)

Capturas da UMR-73: o "antes" de oito telas, para o antes/depois do redesign e para a E0.2 conferir o
mapeamento de tokens. Visual de hoje: `@umami/react-zen` 0.255, sem nenhuma mudança do redesign.

Cada PNG tem o tamanho exato do viewport (só a primeira dobra): `<tela>-<largura>-<tema>.png`.

| Largura | Viewport |
| --- | --- |
| 375 | 375 × 812 |
| 1440 | 1440 × 900 |

Temas: `light` e `dark`. São 8 telas × 2 larguras × 2 temas = 32 PNGs (1,4 MB). Idioma pt-BR.

| Tela | Rota |
| --- | --- |
| `login` | `/login` |
| `websites` | `/websites` |
| `overview` | `/websites/{id}` (Demo SaaS, últimas 24 horas) |
| `realtime` | `/websites/{id}/realtime` |
| `sessions` | `/websites/{id}/sessions` |
| `funnel` | `/websites/{id}/funnels` (funil "Cadastro": `/` → `/pricing` → `/signup`) |
| `profile` | `/settings/profile` |
| `users` | `/admin/users` |

## Dados

Só dados de teste: os sites Demo Blog e Demo SaaS do `pnpm db:seed` (31 dias), o funil "Cadastro" criado
pela API e o admin do banco novo, que entrou pelo primeiro acesso com o `ADMIN_EMAIL` fictício
`admin@example.test`. Nenhum dado pessoal.

## Como reproduzir

1. Postgres de teste preso em `127.0.0.1` e migrações:
   `docker run -d --name umr73-pg -e POSTGRES_USER=umami -e POSTGRES_PASSWORD=<teste> -e POSTGRES_DB=umami -p 127.0.0.1:35432:5432 postgres:17-alpine`
   e `DATABASE_URL=… pnpm db:migrate`.
2. Seed: o schema gera o client com `runtime = "cloudflare"`, que o `tsx` não carrega no Node. Gere um
   client Node a partir de uma cópia do schema fora do repositório (`runtime = "nodejs"`, sem
   `compilerBuild`, mesmo `output`) com `prisma generate --schema <cópia>` e rode `pnpm db:seed`.
3. `next dev` com `DATABASE_URL`, `APP_SECRET` e `ADMIN_EMAIL=admin@example.test` (variáveis de teste,
   sem o `.env`). Peça o link em `POST /api/auth/magic-link`: fora de produção o provedor `log` mostra o
   link no console. Gaste o token em `POST /api/auth/magic-link/verify` e use o token de sessão
   (`umami.auth` no `localStorage`).
4. Crie o funil por `POST /api/reports` e capture com Playwright (contexto com `colorScheme`,
   `locale: 'pt-BR'`, `reducedMotion: 'reduce'`, `umami.theme` e `umami.locale` no `localStorage`, o
   indicador `nextjs-portal` escondido), como no `scripts/visual-compare.mjs`.
5. No fim, apague o container e volte o client com `pnpm generate:db:client`.

O tempo real e as datas relativas ("há 6 minutos") dependem da hora da captura (2026-12-10).
