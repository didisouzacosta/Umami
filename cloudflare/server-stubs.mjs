// Server-only aliases that keep browser-only libraries out of the Cloudflare Worker bundle
// (UMI-24). Startup on Cloudflare is almost all parsing and compiling the bundle, so code the
// server never runs still costs CPU on every cold start. Used by next.config.ts for the server
// build only; the browser bundle keeps the real packages. Tested in server-stubs.test.ts.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const stubs = path.join(path.dirname(fileURLToPath(import.meta.url)), 'stubs');

/** @param {{ defaultLocale?: string }} options the build's DEFAULT_LOCALE */
export function serverStubAliases({ defaultLocale = '' } = {}) {
  const aliases = {
    'chart.js$': path.join(stubs, 'chart.js'),
    'chart.js/auto$': path.join(stubs, 'chart.js'),
    'chartjs-adapter-date-fns$': path.join(stubs, 'empty.js'),
    'rrweb-player$': path.join(stubs, 'rrweb-player.js'),
  };

  // The server renders in DEFAULT_LOCALE (the user's choice is only known in the browser). With
  // another default the server would format dates in that language, so the real locales stay.
  if (!defaultLocale || defaultLocale === 'en-US') {
    aliases['date-fns/locale$'] = path.join(stubs, 'date-fns-locale.js');
  }

  return aliases;
}
