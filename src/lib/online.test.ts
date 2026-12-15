import { describe, expect, test } from 'vitest';
import {
  countOnlineByCountry,
  getActiveSessions,
  getElapsed,
  getMarkerPlacement,
  getMarkerSize,
  getOnlineVisitors,
  groupOnlineByCity,
  isOnline,
  ONLINE_WINDOW,
  toTime,
} from './online';

const NOW = Date.parse('2026-12-14T14:05:00Z');
const ago = (seconds: number) => new Date(NOW - seconds * 1000).toISOString();

function event(sessionId: string, seconds: number, extra: Record<string, any> = {}) {
  return {
    __type: 'pageview',
    sessionId,
    createdAt: ago(seconds),
    eventName: '',
    urlPath: '/',
    browser: 'chrome',
    os: 'Mac OS',
    device: 'desktop',
    country: 'BR',
    region: 'BR-SP',
    city: 'São Paulo',
    referrerDomain: '',
    hostname: 'exemplo.com.br',
    ...extra,
  };
}

describe('isOnline', () => {
  test('a janela é de 5 minutos', () => {
    expect(ONLINE_WINDOW).toBe(5 * 60 * 1000);
  });

  test('evento até 5 minutos atrás conta; depois, não', () => {
    expect(isOnline(ago(0), NOW)).toBe(true);
    expect(isOnline(ago(300), NOW)).toBe(true);
    expect(isOnline(ago(301), NOW)).toBe(false);
  });

  test('aceita data, texto ou número, e recusa data inválida', () => {
    expect(isOnline(new Date(NOW - 1000), NOW)).toBe(true);
    expect(isOnline(NOW - 1000, NOW)).toBe(true);
    expect(isOnline('não é data', NOW)).toBe(false);
    expect(isOnline(undefined, NOW)).toBe(false);
  });

  test('relógio adiantado (evento no futuro) ainda conta como online', () => {
    expect(isOnline(new Date(NOW + 2000), NOW)).toBe(true);
  });
});

describe('toTime', () => {
  test('data sem fuso (ClickHouse) vale como UTC', () => {
    expect(toTime('2026-12-14 14:05:00.000')).toBe(NOW);
    expect(toTime('2026-12-14T14:05:00')).toBe(NOW);
    expect(toTime('2026-12-14T14:05:00Z')).toBe(NOW);
  });
});

describe('getActiveSessions', () => {
  test('vale o evento mais recente de cada sessão', () => {
    const active = getActiveSessions(
      [event('a', 400), event('a', 10), event('b', 400), event('c', 299)],
      NOW,
    );

    expect([...active].sort()).toEqual(['a', 'c']);
  });

  test('ignora linha sem sessão ou sem data, e lista vazia', () => {
    expect(getActiveSessions([event('', 1), { sessionId: 'x' } as any], NOW).size).toBe(0);
    expect(getActiveSessions(undefined, NOW).size).toBe(0);
  });
});

describe('getOnlineVisitors', () => {
  const events = [
    // Do mais novo para o mais antigo, como a rota devolve.
    event('a', 12, { __type: 'event', eventName: 'cadastro-click', urlPath: '/precos' }),
    event('b', 40, { urlPath: '/blog', browser: 'ios', os: 'iOS', device: 'mobile' }),
    event('a', 50, { urlPath: '/precos' }),
    event('a', 60, { __type: 'session', urlPath: '/' }),
    event('a', 60, { urlPath: '/' }),
    event('c', 600, { urlPath: '/antigo' }),
  ];

  test('só quem teve evento nos últimos 5 minutos, do mais recente para o mais antigo', () => {
    expect(getOnlineVisitors(events, NOW).map(visitor => visitor.sessionId)).toEqual(['a', 'b']);
  });

  test('a página atual é a do último evento, e os dados vêm da sessão', () => {
    const [a, b] = getOnlineVisitors(events, NOW);

    expect(a).toMatchObject({
      urlPath: '/precos',
      country: 'BR',
      region: 'BR-SP',
      city: 'São Paulo',
      browser: 'chrome',
      lastAt: NOW - 12000,
    });
    expect(b).toMatchObject({ urlPath: '/blog', os: 'iOS', device: 'mobile' });
  });

  test('a linha do tempo vai do mais antigo ao mais novo, sem a linha "sessão"', () => {
    const [a] = getOnlineVisitors(events, NOW);

    expect(a.events.map(item => [item.__type, item.urlPath, item.eventName])).toEqual([
      ['pageview', '/', ''],
      ['pageview', '/precos', ''],
      ['event', '/precos', 'cadastro-click'],
    ]);
  });

  test('sem cidade, região ou país, os campos ficam vazios', () => {
    const [visitor] = getOnlineVisitors(
      [event('x', 5, { city: undefined, region: null, country: undefined })],
      NOW,
    );

    expect(visitor).toMatchObject({ city: '', region: '', country: '' });
  });
});

describe('countOnlineByCountry', () => {
  test('conta visitantes por país, e não eventos', () => {
    const visitors = getOnlineVisitors(
      [
        event('a', 1),
        event('a', 2),
        event('b', 3, { country: 'US' }),
        event('c', 4),
        event('d', 5, { country: '' }),
      ],
      NOW,
    );

    expect(countOnlineByCountry(visitors)).toEqual({ BR: 2, US: 1 });
  });
});

describe('groupOnlineByCity', () => {
  const visitors = getOnlineVisitors(
    [
      event('sp1', 12),
      event('rj1', 60, { city: 'Rio de Janeiro', region: 'BR-RJ' }),
      event('cwb', 240, { city: 'Curitiba', region: 'BR-PR' }),
      event('sp2', 40),
      event('rj2', 180, { city: 'Rio de Janeiro', region: 'BR-RJ' }),
      event('sp3', 120),
      event('lis', 30, { country: 'PT', region: 'PT-11', city: 'Lisboa' }),
      event('sem', 20, { city: '' }),
    ],
    NOW,
  );

  test('agrupa por cidade, da maior para a menor, e "desconhecida" por último', () => {
    const groups = groupOnlineByCity(visitors, 'BR');

    expect(groups.map(group => [group.city, group.visitors.length])).toEqual([
      ['São Paulo', 3],
      ['Rio de Janeiro', 2],
      ['Curitiba', 1],
      ['', 1],
    ]);
    expect(groups[0].visitors.map(visitor => visitor.sessionId)).toEqual(['sp1', 'sp2', 'sp3']);
  });

  test('sem país escolhido, junta todos; empate fica com quem teve evento mais recente', () => {
    const groups = groupOnlineByCity(visitors);

    expect(groups.map(group => group.city)).toEqual([
      'São Paulo',
      'Rio de Janeiro',
      'Lisboa',
      'Curitiba',
      '',
    ]);
  });

  test('cidades com o mesmo nome em regiões diferentes ficam separadas', () => {
    const groups = groupOnlineByCity(
      getOnlineVisitors(
        [
          event('a', 1, { region: 'US-TX', country: 'US', city: 'Paris' }),
          event('b', 2, { region: 'FR-IDF', country: 'FR', city: 'Paris' }),
        ],
        NOW,
      ),
    );

    expect(groups).toHaveLength(2);
  });
});

describe('getMarkerSize', () => {
  test('P com 1, M de 2 a 4, G com 5 ou mais', () => {
    expect([1, 2, 4, 5, 40].map(getMarkerSize)).toEqual([
      'small',
      'medium',
      'medium',
      'large',
      'large',
    ]);
  });

  test('sem ninguém não tem marcador', () => {
    expect(getMarkerSize(0)).toBeUndefined();
  });
});

describe('getMarkerPlacement', () => {
  test('o centro do país em porcentagem do mapa', () => {
    expect(getMarkerPlacement([364, 184.5])).toEqual({ left: '50%', top: '50%', side: 'end' });
  });

  test('perto da borda direita, o tooltip abre do outro lado', () => {
    expect(getMarkerPlacement([700, 100]).side).toBe('start');
  });
});

describe('getElapsed', () => {
  test('segundos até 59; depois, minutos inteiros', () => {
    expect(getElapsed(NOW - 12000, NOW)).toEqual({ value: 12, unit: 'second' });
    expect(getElapsed(NOW - 59999, NOW)).toEqual({ value: 59, unit: 'second' });
    expect(getElapsed(NOW - 60000, NOW)).toEqual({ value: 1, unit: 'minute' });
    expect(getElapsed(NOW - 299000, NOW)).toEqual({ value: 4, unit: 'minute' });
  });

  test('nunca negativo', () => {
    expect(getElapsed(NOW + 5000, NOW)).toEqual({ value: 0, unit: 'second' });
  });
});
