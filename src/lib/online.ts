// Quem está online agora (E0.6.10): a regra única do painel "Online agora" e do registro de
// atividades do tempo real. Online é a sessão com evento nos últimos 5 minutos.
import { MAP_HEIGHT, MAP_WIDTH } from './world-map';

export const ONLINE_MINUTES = 5;
export const ONLINE_WINDOW = ONLINE_MINUTES * 60 * 1000;

/** Uma linha do registro do tempo real (`RealtimeEvent`), com o que o painel usa. */
export interface OnlineEvent {
  __type?: string;
  sessionId: string;
  createdAt: Date | string | number;
  eventName?: string;
  urlPath?: string;
  browser?: string;
  os?: string;
  device?: string;
  country?: string;
  region?: string | null;
  city?: string | null;
}

export interface OnlineVisitor {
  sessionId: string;
  urlPath: string;
  browser: string;
  os: string;
  device: string;
  country: string;
  region: string;
  city: string;
  /** Hora do último evento, em ms. */
  lastAt: number;
  /** Do mais antigo para o mais novo. */
  events: OnlineEvent[];
}

export interface OnlineCity {
  key: string;
  country: string;
  region: string;
  city: string;
  visitors: OnlineVisitor[];
}

export type MarkerSize = 'small' | 'medium' | 'large';

// O ClickHouse devolve a data sem fuso ("2026-12-14 14:01:32.000"): ela é UTC, e não a hora local.
const ZONELESS = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/** A hora em ms; data sem fuso vale como UTC. */
export function toTime(value: unknown) {
  if (value === undefined || value === null || value === '') return Number.NaN;
  if (typeof value === 'string' && ZONELESS.test(value)) {
    return new Date(`${value.replace(' ', 'T')}Z`).getTime();
  }
  return new Date(value as string).getTime();
}

/** O evento conta como online até 5 minutos depois (inclusive). */
export function isOnline(createdAt: unknown, now: number) {
  const time = toTime(createdAt);
  return !Number.isNaN(time) && now - time <= ONLINE_WINDOW;
}

function latestBySession(events: OnlineEvent[] | undefined) {
  const latest = new Map<string, number>();

  for (const event of events ?? []) {
    const time = toTime(event?.createdAt);
    if (!event?.sessionId || Number.isNaN(time)) continue;

    const previous = latest.get(event.sessionId);
    if (previous === undefined || time > previous) latest.set(event.sessionId, time);
  }

  return latest;
}

/** As sessões online: vale o evento mais recente de cada uma. */
export function getActiveSessions(events: OnlineEvent[] | undefined, now: number) {
  const active = new Set<string>();

  for (const [sessionId, time] of latestBySession(events)) {
    if (isOnline(time, now)) active.add(sessionId);
  }

  return active;
}

/** Os visitantes online, do evento mais recente para o mais antigo. */
export function getOnlineVisitors(events: OnlineEvent[] | undefined, now: number) {
  const active = getActiveSessions(events, now);
  const visitors = new Map<string, OnlineVisitor>();

  // A linha "sessão" repete o primeiro evento: fica fora da linha do tempo.
  const rows = (events ?? [])
    .filter(event => active.has(event?.sessionId) && event.__type !== 'session')
    .map(event => ({ event, time: toTime(event.createdAt) }))
    .sort((a, b) => a.time - b.time);

  for (const { event, time } of rows) {
    const visitor = visitors.get(event.sessionId);

    if (visitor) {
      visitor.events.push(event);
      if (time >= visitor.lastAt) {
        visitor.lastAt = time;
        visitor.urlPath = event.urlPath || visitor.urlPath;
      }
      continue;
    }

    visitors.set(event.sessionId, {
      sessionId: event.sessionId,
      urlPath: event.urlPath || '',
      browser: event.browser || '',
      os: event.os || '',
      device: event.device || '',
      country: event.country || '',
      region: event.region || '',
      city: event.city || '',
      lastAt: time,
      events: [event],
    });
  }

  return [...visitors.values()].sort((a, b) => b.lastAt - a.lastAt);
}

/** Visitantes online por país. Quem não tem país fica de fora do mapa. */
export function countOnlineByCountry(visitors: OnlineVisitor[]) {
  const counts: Record<string, number> = {};

  for (const { country } of visitors) {
    if (country) counts[country] = (counts[country] ?? 0) + 1;
  }

  return counts;
}

/**
 * Os visitantes por cidade, da cidade com mais gente para a com menos; no empate, a de evento
 * mais recente. A cidade desconhecida fica por último. Com `country`, só esse país.
 */
export function groupOnlineByCity(visitors: OnlineVisitor[], country?: string) {
  const groups = new Map<string, OnlineCity>();

  for (const visitor of visitors) {
    if (country && visitor.country !== country) continue;

    // A região separa cidades de mesmo nome.
    const key = visitor.city ? [visitor.country, visitor.region, visitor.city].join('|') : '';
    const group = groups.get(key);

    if (group) {
      group.visitors.push(visitor);
    } else {
      groups.set(key, {
        key,
        country: visitor.city ? visitor.country : '',
        region: visitor.city ? visitor.region : '',
        city: visitor.city,
        visitors: [visitor],
      });
    }
  }

  const latest = (group: OnlineCity) => Math.max(...group.visitors.map(item => item.lastAt));

  return [...groups.values()].sort(
    (a, b) =>
      Number(!a.city) - Number(!b.city) ||
      b.visitors.length - a.visitors.length ||
      latest(b) - latest(a),
  );
}

/** O tamanho do marcador do país: P com 1, M de 2 a 4, G com 5 ou mais. */
export function getMarkerSize(count: number): MarkerSize | undefined {
  if (!(count > 0)) return undefined;
  if (count === 1) return 'small';
  return count < 5 ? 'medium' : 'large';
}

// Daqui para a direita, o tooltip abre à esquerda do marcador para não sair do mapa.
const FLIP_AT = 0.75;

/** Onde fica o marcador, em porcentagem do mapa, e de que lado abre o tooltip. */
export function getMarkerPlacement([x, y]: [number, number]) {
  const percent = (value: number) => `${Math.round(value * 10000) / 100}%`;

  return {
    left: percent(x / MAP_WIDTH),
    top: percent(y / MAP_HEIGHT),
    side: x / MAP_WIDTH > FLIP_AT ? ('start' as const) : ('end' as const),
  };
}

/** Tempo desde o último evento: segundos até 59, depois minutos inteiros. */
export function getElapsed(lastAt: number, now: number) {
  const seconds = Math.max(0, Math.floor((now - lastAt) / 1000));

  return seconds < 60
    ? { value: seconds, unit: 'second' as const }
    : { value: Math.floor(seconds / 60), unit: 'minute' as const };
}
