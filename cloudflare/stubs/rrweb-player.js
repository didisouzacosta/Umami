// Stand-in for `rrweb-player` in the Cloudflare server build (UMI-24). The session replay loads it
// with `import('rrweb-player')` inside an effect, in the browser only; without this the dynamic
// chunk still ships in the Worker bundle. The browser bundle keeps the real player.
export default class RRWebPlayer {
  constructor() {
    throw new Error('rrweb-player não roda no servidor: o replay é montado no navegador.');
  }
}
