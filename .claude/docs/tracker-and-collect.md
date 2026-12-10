# Rastreamento e coleta

Não tem tela, mas **não pode quebrar**: é o que mantém os outros projetos medindo.

- **Script:** `src/tracker/index.ts` (rollup → `public/script.js`). Atributos: `data-website-id`, `data-host-url`, `data-auto-track`, `data-domains`, `data-tag`, `data-exclude-*`, `data-performance` e `data-errors`. Eventos por `data-umami-event-*` ou `umami.track()`.
- **Recorder:** `src/recorder` (→ `/recorder.js`, rrweb), configurado por site (`replayConfig`).
- **Endpoints:** `POST /api/send`, `POST /api/batch`, `POST /api/record` e `/api/heartbeat`; pixel `GET /p/{slug}` e link `GET /q/{slug}` (`app/(collect)/`).
- **No fork:**
  - Públicos no Access: `/script.js`, `/api/send` e `/api/batch`. O resto pede login (ver `CLOUDFLARE.md` e a tarefa de segurança `UMI-2`).
  - O Worker limita a coleta a 300 por minuto por IP (429) e o login e o 2FA a 10 por minuto.
  - A localização vem dos cabeçalhos `cf-*` gravados pelo Worker a partir de `request.cf`. Não há MaxMind.
  - O IP do cliente vem de `cf-connecting-ip` (`CLIENT_IP_HEADER`).
  - Telemetria desligada (`DISABLE_TELEMETRY`).
- **Regra para o redesign:** nenhuma tarefa de redesign mexe em `src/tracker`, `src/recorder`, `app/(collect)` ou `app/api/send|batch|record`. Se mexer, a tarefa não é de redesign.
