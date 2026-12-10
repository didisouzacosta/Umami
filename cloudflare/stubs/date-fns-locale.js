// Stand-in for `date-fns/locale` in the Cloudflare server build (UMI-24). Only src/lib/lang.ts
// imports it, to format dates in the user's language. On the server that language is always the
// default: the preference lives in the browser's localStorage, and no API route formats dates with
// the request's locale. Every name resolves to English, which keeps the other ~50 locales (about
// 1.8 MB of source) out of the bundle that every cold start parses. next.config.ts applies it only
// when the build's DEFAULT_LOCALE is empty or en-US (cloudflare/server-stubs.mjs).
import { enUS } from 'date-fns/locale/en-US';

export { enUS };
export const arSA = enUS;
export const az = enUS;
export const be = enUS;
export const bg = enUS;
export const bn = enUS;
export const bs = enUS;
export const ca = enUS;
export const cs = enUS;
export const da = enUS;
export const de = enUS;
export const el = enUS;
export const enGB = enUS;
export const es = enUS;
export const faIR = enUS;
export const fi = enUS;
export const fr = enUS;
export const gl = enUS;
export const he = enUS;
export const hi = enUS;
export const hr = enUS;
export const hu = enUS;
export const id = enUS;
export const it = enUS;
export const ja = enUS;
export const ka = enUS;
export const km = enUS;
export const ko = enUS;
export const lt = enUS;
export const mn = enUS;
export const ms = enUS;
export const nb = enUS;
export const nl = enUS;
export const pl = enUS;
export const pt = enUS;
export const ptBR = enUS;
export const ro = enUS;
export const ru = enUS;
export const sk = enUS;
export const sl = enUS;
export const sv = enUS;
export const ta = enUS;
export const th = enUS;
export const tr = enUS;
export const uk = enUS;
export const uz = enUS;
export const vi = enUS;
export const zhCN = enUS;
export const zhTW = enUS;
