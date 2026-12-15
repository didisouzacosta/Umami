import { useMemo, useState } from 'react';
import { OnlinePanel, OnlineVisitorRow, Timeline } from '@/components/metrics/OnlinePanel';
import panelStyles from '@/components/metrics/OnlinePanel.module.css';
import { MarkerShape, OnlineMap } from '@/components/metrics/WorldMap';
import { countOnlineByCountry, getOnlineVisitors, type OnlineEvent } from '@/lib/online';
import styles from './galeria.module.css';

// Dados de exemplo do quadro da L4.3 (modo Online agora). Os IDs dão as cores dos avatares do quadro.
const NOW = Date.parse('2026-12-14T17:02:26Z');

function visit(
  sessionId: string,
  secondsAgo: number,
  session: Partial<OnlineEvent>,
  urlPath = '/',
  eventName = '',
): OnlineEvent {
  return {
    __type: eventName ? 'event' : 'pageview',
    sessionId,
    createdAt: new Date(NOW - secondsAgo * 1000).toISOString(),
    eventName,
    urlPath,
    ...session,
  };
}

const MAC_CHROME = { browser: 'chrome', os: 'Mac OS', device: 'desktop' };
const SAO_PAULO = { country: 'BR', region: 'BR-SP', city: 'São Paulo' };
const RIO = { country: 'BR', region: 'BR-RJ', city: 'Rio de Janeiro' };

const EVENTS: OnlineEvent[] = [
  visit('online-sp1-400', 12, { ...MAC_CHROME, ...SAO_PAULO }, '/precos', 'cadastro-click'),
  visit('online-sp1-400', 16, { ...MAC_CHROME, ...SAO_PAULO }, '/precos'),
  visit('online-sp1-400', 28, { ...MAC_CHROME, ...SAO_PAULO }, '/recursos'),
  visit('online-sp1-400', 54, { ...MAC_CHROME, ...SAO_PAULO }, '/'),
  visit(
    'online-sp2-120',
    40,
    { browser: 'safari', os: 'iOS', device: 'mobile', ...SAO_PAULO },
    '/blog/analytics-sem-cookie',
  ),
  visit('online-sp3-160', 120, {
    browser: 'firefox',
    os: 'Windows',
    device: 'desktop',
    ...SAO_PAULO,
  }),
  visit(
    'online-rj1-20',
    60,
    { browser: 'chrome', os: 'Android OS', device: 'mobile', ...RIO },
    '/precos',
  ),
  visit(
    'online-rj2-180',
    180,
    { browser: 'edge', os: 'Windows', device: 'desktop', ...RIO },
    '/docs/instalacao',
  ),
  visit('online-cwb-100', 240, {
    browser: 'safari',
    os: 'Mac OS',
    device: 'desktop',
    country: 'BR',
    region: 'BR-PR',
    city: 'Curitiba',
  }),
  visit('online-us-1', 30, {
    ...MAC_CHROME,
    country: 'US',
    region: 'US-CA',
    city: 'San Francisco',
  }),
  visit('online-us-2', 90, { ...MAC_CHROME, country: 'US', region: 'US-NY', city: 'New York' }),
  visit('online-de-1', 70, { ...MAC_CHROME, country: 'DE', region: 'DE-BE', city: 'Berlin' }),
  visit('online-pt-1', 50, { ...MAC_CHROME, country: 'PT', region: 'PT-11', city: 'Lisboa' }),
  visit('online-jp-1', 200, { ...MAC_CHROME, country: 'JP', region: 'JP-13', city: 'Tokyo' }),
  visit('online-ar-1', 100, { ...MAC_CHROME, country: 'AR', region: 'AR-C', city: '' }),
];

const VISITORS = getOnlineVisitors(EVENTS, NOW);
const COUNTS = countOnlineByCountry(VISITORS);
const ROW = VISITORS.find(visitor => visitor.sessionId === 'online-sp1-400');
const ORANGE = { ...ROW, sessionId: 'online-orange-300' };

export function MapaOnlineSection() {
  return (
    <div className={styles.dotMap}>
      <OnlineMap counts={COUNTS} selected="BR" active="BR" />
    </div>
  );
}

export function PainelOnlineSection() {
  return (
    <div className={styles.onlinePanel}>
      <OnlinePanel visitors={VISITORS} now={NOW} country="BR" defaultOpen="online-sp1-400" />
    </div>
  );
}

export function MarcadorOnlineSection() {
  return (
    <div className={styles.onlineMarkers}>
      <MarkerShape size="small" />
      <MarkerShape size="medium" />
      <MarkerShape size="large" />
      <MarkerShape size="large" active />
    </div>
  );
}

export function LinhaDeVisitanteSection() {
  return (
    <ul className={`${panelStyles.visitors} ${styles.onlineRows}`}>
      <OnlineVisitorRow visitor={ORANGE} now={NOW} />
      <OnlineVisitorRow visitor={ORANGE} now={NOW} state="hover" />
      <OnlineVisitorRow visitor={ORANGE} now={NOW} isOpen showDetails={false} />
    </ul>
  );
}

export function EventosDaLinhaDoTempoSection() {
  return (
    <div className={styles.onlineRows}>
      <Timeline events={ROW.events.slice(-2)} />
    </div>
  );
}

// O mapa e o painel juntos, como a E4.3 vai usar: o marcador filtra, e sem ninguém fica o vazio.
export function OnlineAoVivoSection() {
  const [country, setCountry] = useState<string>();
  const [isEmpty, setIsEmpty] = useState(false);
  const visitors = useMemo(() => (isEmpty ? [] : VISITORS), [isEmpty]);

  return (
    <div className={styles.onlineLive}>
      <label>
        <input
          type="checkbox"
          checked={isEmpty}
          onChange={event => setIsEmpty(event.target.checked)}
        />{' '}
        Ninguém online
      </label>
      <div className={styles.onlineLiveBody}>
        <OnlineMap
          counts={countOnlineByCountry(visitors)}
          selected={country}
          onSelect={setCountry}
        />
        <OnlinePanel visitors={visitors} now={NOW} country={country} onCountryChange={setCountry} />
      </div>
    </div>
  );
}

export function MapaOnlineNoCelularSection() {
  return (
    <div className={styles.onlinePhoneMap}>
      <OnlineMap counts={COUNTS} selected="BR" active="BR" />
    </div>
  );
}

export function PainelOnlineNoCelularSection() {
  return (
    <div className={styles.onlinePhone}>
      <OnlinePanel visitors={VISITORS} now={NOW} country="BR" defaultOpen="online-sp1-400" />
    </div>
  );
}
