# Umami on Cloudflare Workers

This fork (`didisouzacosta/Umami`, branch `main`, rebased on upstream `master` at Umami v3.5.1) runs Umami as a single Worker, built with
OpenNext. Postgres is reached through Hyperdrive. ClickHouse, Kafka and Redis are not used.

It is served at `https://analytics.adrianosouzacosta.com.br`, behind Cloudflare Access.

## What changed compared with upstream

| File | Why |
|---|---|
| `src/lib/prisma.ts` | On Workers, one Prisma client per request through the `HYPERDRIVE` binding (a socket cannot be reused across requests). Outside Workers it behaves as upstream. |
| `prisma/schema.prisma` | `runtime = "cloudflare"` (Workers cannot compile wasm at runtime) and `compilerBuild = "small"` (smaller bundle). |
| `src/lib/detect.ts` | On Workers, private and loopback addresses are recognised with `ipaddr.js` (`is-localhost-ip` probes public addresses with a UDP bind that never settles there, which left every real event hanging), and the MaxMind lookup is skipped (no filesystem). |
| `cloudflare/worker.ts` | Sets the `cf-*` location headers Umami reads from `request.cf`, replacing any a client sent. Rate limits sign-in (`/api/auth/magic-link`, `/api/auth/magic-link/verify`, `/api/2fa/verify` and the removed `/api/auth/login`, listed in `cloudflare/rate-limit.ts`) to 10 attempts per IP per minute, shared. |
| `next.config.ts` | When `CLOUDFLARE_BUILD` is set: leaves build tools and unused engines out of file tracing, keeps `@prisma/adapter-pg` external (so `pg` gets its Workers socket) and leaves the Prisma `.wasm?module` import for Wrangler to bundle. |
| `open-next.config.ts` | Builds with webpack. Turbopack copies the Prisma client into every route (38 MB), and the Worker then exceeds the startup CPU limit; webpack shares it (16 MB, about 310 ms startup). |
| `wrangler.jsonc` | Custom domain only (workers.dev and preview URLs off, so Access cannot be bypassed), placement next to the database (`aws:us-east-1`), the sign-in rate limiter, `CLIENT_IP_HEADER=cf-connecting-ip` (Umami otherwise trusts a client-sent `True-Client-IP` first), logs and traces. |
| `src/components/icons.ts` | Exports the icons the app uses instead of `export * from 'lucide-react'`, which kept every icon in the server bundle. |
| `cloudflare/stubs/` | Server-only stand-ins aliased in `next.config.ts`: inert `redis`, `kafkajs` and `@clickhouse/client` (not used on Cloudflare; Umami builds a Redis client at import time), and a `lucide-react` with only the icons in use, because `@umami/react-zen` re-exports the whole package at runtime. Run `node cloudflare/stubs/generate-lucide-react.mjs` after using a new icon. `cloudflare/server-stubs.mjs` adds the browser-only libraries the server never runs: `chart.js` (charts are created in an effect), `rrweb-player` (loaded on demand by the replay) and, when `DEFAULT_LOCALE` is empty or `en-US`, the `date-fns` locales (the user's language is only known in the browser, so the server always renders the default). They took about 1.3 MB (9.5%) off the Worker bundle. |
| `src/lib/mail/` | E-mail, which upstream does not send: `sendMail()` over the shared Mailer (`MAILER` service binding, `MAILER_PROJECT`), the Cloudflare Email Service (`EMAIL` `send_email` binding, sender in `MAIL_FROM`), or the console outside production. `MAIL_PROVIDER` forces one. In production without a binding it returns `not_configured` and sends nothing. Providers are pluggable adapters; see [Adding an e-mail provider](#adding-an-e-mail-provider). |
| `src/lib/magic-link/`, `src/app/api/auth/magic-link`, `src/app/login` | Sign-in by Magic Link only; there is no password (see [Sign-in](#sign-in-magic-link)). |
| `package.json` (`build:cf`, `preview:cf`, `deploy:cf`) | Build and deploy scripts. |
| `.github/workflows/cloudflare.yml` | Runs only for `main`. **Testes e build** (pull requests and pushes to `main`) runs `pnpm verify` (frozen-lockfile install, fork lint, workspace packages, tests, Cloudflare build; the runner has no Gitleaks, so secret scanning is the **Scan for secrets** job in `gitleaks.yml`). **Ensaio de deploy** (pull requests to `main` only) builds, uploads a Worker version with no traffic (`opennextjs-cloudflare upload`, tagged `pr-<number>`; the active deployment does not change) and runs a read-only `prisma migrate status`, listing pending migrations in the job summary (pending migrations pass, read or connection errors fail); without the secrets (fork PRs) it fails instead of being skipped. On push to `main`, **Deploy em produção** migrates and deploys with `wrangler.adriano.jsonc`. The rehearsal upload and the deploy run through `scripts/with-startup-retry.mjs`: when Cloudflare rejects the version for exceeding the startup CPU limit (error 10021, which fluctuates with identical code), it retries once after 15 s and leaves a warning and a job-summary line; any other error fails at once. A successful upload or deploy whose reported startup is above 600 ms also leaves a warning and a job-summary line, without failing, so a heavier server bundle shows up in the promotion PR. Needs the `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `DIRECT_DATABASE_URL` repository secrets (`DIRECT_DATABASE_URL` is optional for the deploy, required for the rehearsal). `develop` has no CI: it is verified locally with `pnpm verify`. `main` is protected: the three checks above are required for merges and pushes, admins included, without required reviews or up-to-date branches; force-push and deletion are blocked. Worker secrets (`APP_SECRET`, `DATABASE_URL`, `ADMIN_EMAIL`) live on the Worker and survive deploys, so they are not GitHub secrets. |

The gzipped bundle is about 3.7 MB, so the Workers Paid plan is required (Free allows 3 MB).

## Hyperdrive caching is off

Hyperdrive caches read queries for 60 s by default. The panel then reads cached answers: a website,
funnel or report created a moment ago is missing from its list for up to a minute, so it looks as if
it was not created (on 08/12/2026 this produced a duplicate website). Collection only writes, which is
never cached, so caching bought nothing. It is disabled on the `umami` configuration
(`wrangler hyperdrive update <id> --caching-disabled`, 09/12/2026); create new ones with
`--caching-disabled`.

## Latency

A request served by a warm isolate takes about 30 ms of CPU. A cold isolate first runs the
startup (about 370 ms when the server bundle was 15 MB; it is mostly parsing) and then loads the Next.js server on the
first request (about 700 ms of CPU in production), because OpenNext imports the server handler
lazily. With little traffic most requests reach a cold isolate, so they take 1 to 1.5 s end to end.
Trimming the bundle (icons, unused Redis/Kafka/ClickHouse clients) cut the cold CPU by about 18%;
taking the browser-only libraries out of the server bundle brought it to 12.6 MB (UMI-24).
Visitors do not wait on it: the tracker sends events in the background. A mobile app should do the same.

## Local run

```bash
docker run -d --name umami-cf-pg -e POSTGRES_USER=umami -e POSTGRES_PASSWORD=umami -e POSTGRES_DB=umami -p 127.0.0.1:25432:5432 postgres:17-alpine
```

`.env` and `.dev.vars` need `DATABASE_URL` and `APP_SECRET`, plus `ADMIN_EMAIL` for the first access. Then:

```bash
npx pnpm@12.3.4 install
npx pnpm@12.3.4 run db:migrate
npx pnpm@12.3.4 run build:cf
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgresql://umami:umami@127.0.0.1:25432/umami npx wrangler dev
```

Open `/login` and ask for a link with the `ADMIN_EMAIL` address. The link is built from `APP_URL`
(`http://localhost:8787` here), so set it too; without it no link is sent. With `pnpm dev` the e-mail goes to the
console (the `log` provider), so copy the link from there. The Cloudflare build runs with `NODE_ENV=production`,
so under `wrangler dev` there is no console provider: it needs the `MAILER` or `EMAIL` binding. See
[Sign-in](#sign-in-magic-link).

## Deploy

1. Create a Postgres database. For example, create a PlanetScale Postgres database from the
   Cloudflare dashboard (Workers → Hyperdrive), which also creates the Hyperdrive configuration.
   Any Postgres works with `wrangler hyperdrive create umami --connection-string=...`.
2. Put the Hyperdrive id into `wrangler.jsonc` in place of the placeholder.
3. Apply migrations from your machine against the direct database URL:
   `DATABASE_URL=postgresql://... npx pnpm@12.3.4 run db:migrate`
4. Move `.env` out of the project while building: OpenNext copies every `.env*` file into the
   Worker bundle. `prisma generate` still needs a `DATABASE_URL`, so pass a placeholder:
   `DATABASE_URL=postgresql://build:build@localhost:5432/build npx pnpm@12.3.4 run build:cf`
5. Set `APP_URL` (the panel's `https://` address) in `vars` and an e-mail provider (`MAILER`, or
   `send_email` with `MAIL_FROM`): sign-in is by e-mail only.
   Deploy with the secrets in a JSON file (`{"DATABASE_URL": "postgresql://hyperdrive.invalid/postgres", "APP_SECRET": "...", "ADMIN_EMAIL": "..."}`).
   `DATABASE_URL` holds no credentials on purpose: the Worker reads only its scheme, queries go
   through Hyperdrive, and the database password stays in the Hyperdrive configuration.
   `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgresql://... npx wrangler deploy --secrets-file secrets.json`
   The local string is only needed because OpenNext's deploy starts a local proxy first. OpenNext also
   runs `pnpm exec wrangler`, so `pnpm` must be on `PATH`.
6. First access: open `/login`, enter the `ADMIN_EMAIL` address and follow the link. You sign in as
   the oldest admin, whose e-mail is then recorded. Turn on 2FA right away.

## Sign-in (Magic Link)

There is no password. Migration `28_add_magic_link` replaced every stored password with a random
one, so no account, the built-in admin included, can sign in with one; `POST /api/auth/login`
answers 410. The only way in is a Magic Link:

1. `/login` asks for an e-mail and calls `POST /api/auth/magic-link`. The answer is always the same
   200, whether the account exists or not; the link is issued and sent after the response.
2. The link (`APP_URL` + `/login/magic-link?token=…`) is single-use, expires in 15 minutes, and a
   new request invalidates the previous ones. At most 3 links per e-mail every 15 minutes. Only the
   token's SHA-256 is stored.
3. Opening the link does not spend it (mail scanners open links): the "Sign in" button does
   (`POST /api/auth/magic-link/verify`). With 2FA on, the TOTP code comes next.

Variables:

| Name | Kind | What |
|---|---|---|
| `APP_URL` | `vars` | The panel's address. Required in production: the link is built only from it, never from the request's host, and without it no link is sent. `wrangler.adriano.jsonc` sets it; `wrangler.jsonc` has it commented. |
| `ADMIN_EMAIL` | secret | First access. The admin created by the migrations has no e-mail; while no user has this address, a link asked for it signs in as the oldest admin and records it. Set with `wrangler secret put ADMIN_EMAIL` (add `--config wrangler.<name>.jsonc`). Never commit its value. |

Other users are created by an admin with a name and an e-mail. Scripts and integrations use API
keys, which do not depend on sessions. "Sign out everywhere" (`POST /api/me/sessions/revoke`)
replaces the user's random password fingerprint, so every session of that user ends.

## Cloudflare Access

Three self-hosted Access applications cover the hostname:

- **Umami · painel**: `analytics.adrianosouzacosta.com.br`, allow policy for the owner.
- **Umami · coleta**: `/script.js`, `/api/send` and `/api/batch`, with a bypass policy so websites
  and apps can send events. The more specific paths win over the panel application. Session replay
  (`/recorder.js`, `/api/record`) and pixels/links (`/p`, `/q`) are not used, so they stay behind
  the panel's sign-in.
- **Umami · MCP**: `/mcp` only (no wildcard), with a bypass policy so AI clients (Claude, Claude
  Code, Cursor, VS Code) can reach the MCP server. The protection there is the API key: the route
  answers 401 without a `Bearer umami_…` key, keys are stored as hashes, the tools only read, they
  act with the permissions of the key's owner, and a key is revoked in Settings → API keys.

Edge rules on the zone: the free plan's single rate limiting rule also covers `/api/send`,
`/api/batch` and `/mcp` (300 requests per 10 s per IP, block for 10 s), a custom rule only lets
`POST` and `OPTIONS` reach `/api/send` and `/api/batch`, another only lets `GET`, `POST`, `DELETE`
and `OPTIONS` reach `/mcp` (the methods its route declares; MCP clients open the server stream with
`GET`), and a response header rule adds HSTS, `nosniff` and `Referrer-Policy`. The Worker's own
collection limit (`COLLECT_RATE_LIMITER`) is approximate, so the zone rule is the hard cap.

Everything else, including `/login`, the panel and the whole `/api`, asks for an Access sign-in
first. An integration outside the browser calls the API with an API key **and** an Access service
token (`CF-Access-Client-Id` and `CF-Access-Client-Secret` headers), created only when one is
needed. Opening `/api` itself would expose `/api/auth`.

The MCP server only runs when `MCP_ENABLED=1` (`vars` in `wrangler.adriano.jsonc`); otherwise
`/mcp` answers 404. `wrangler.jsonc`, the template for other accounts, leaves it off: whoever turns
it on also needs the **Umami · MCP** application and the two `/mcp` edge rules above.

## Sending events from a mobile app

POST to `https://analytics.adrianosouzacosta.com.br/api/send` with a real `User-Agent` header:

```json
{ "type": "event", "payload": {
  "website": "<website id>", "hostname": "app.example.com",
  "url": "/onboarding/step-1", "name": "purchase", "data": { "plan": "pro" },
  "id": "<stable per-install id>" } }
```

Leave out `name` for a screen view. `id` keeps one person across networks, which retention depends on.

## Adding an e-mail provider

`sendMail()` (`src/lib/mail/index.ts`) knows no provider. Each one is an adapter in `src/lib/mail/providers/`, exported as a factory:

```ts
export const myProvider: MailProviderFactory = {
  name: 'my-provider',          // the MAIL_PROVIDER value; the provider returned uses the same name
  allowedInProduction: true,    // false keeps it out of production (like `log`)
  create({ bindings, vars }) {  // the whole environment: Worker bindings and variables
    // read only this adapter's own binding/variables; return null when they are missing
    return { name: 'my-provider', async send(message) { /* ... */ return { ok: true }; } };
  },
};
```

1. Add the file in `src/lib/mail/providers/` with a unit test next to it.
2. Add one line to the list in `src/lib/mail/providers/index.ts`. The list order is the priority when `MAIL_PROVIDER` is not set.
3. Declare its binding or variables in `wrangler.jsonc` / `wrangler.adriano.jsonc` and document them here.

Adapters return `{ ok: false, code: 'refused' }` when the service declines the message and may throw on transport errors: the port turns any exception (including one from `create`) into `send_failed`, logs only the provider name, the e-mail tag and the error class, and does not try the next provider. Never log the recipient, subject or body in an adapter.

## API test suite

`pnpm test:api` (`tests/api`, Playwright's `request` only, no browser) signs in by Magic Link with
tokens it plants straight into the test database (`tests/api/helpers/auth.ts`): there is no password
and no inbox. The Compose stack sets a fake `ADMIN_EMAIL` so the first sign-in also exercises the
first-access path.

The Docker image of `docker-compose.test.yml` cannot be built by this fork (see below), so run the
suite against `pnpm dev`, with the stack's Postgres:

```bash
docker compose -f docker-compose.test.yml -p umami-api-test up -d --wait db   # 127.0.0.1:55432
DATABASE_URL=postgresql://umami:umami@127.0.0.1:55432/umami pnpm db:migrate
pnpm openapi:generate   # the coverage oracle (public/openapi.json)
PORT=3100 DATABASE_URL=postgresql://umami:umami@127.0.0.1:55432/umami APP_SECRET=umami-api-test-secret \
  TWO_FACTOR_ENCRYPTION_KEY=$(openssl rand -hex 32) \
  DISABLE_BOT_CHECK=1 DISABLE_TELEMETRY=1 DISABLE_UPDATES=1 MCP_ENABLED=1 ADMIN_EMAIL=admin@example.test \
  pnpm dev
# in another terminal
PLAYWRIGHT_BASE_URL=http://localhost:3100 UMAMI_TEST_DB=postgres pnpm test:api:run
docker compose -f docker-compose.test.yml -p umami-api-test down -v
```

There is no end-to-end browser suite: the app has no interface tests (screens are checked by visual
comparison, `scripts/visual-compare.mjs`).

## Known gaps

- A payload `ip` (server-side tracking) gets no location on Workers: there is no MaxMind database.
- The Node-only `build:prisma:client` step (used by the Docker image scripts) does not work with
  `runtime = "cloudflare"`, so `build:cf` skips it. As a result the Docker image (`Dockerfile`,
  `docker-compose.test.yml`) does not build: it copies `/app/generated`, which only that step creates.
