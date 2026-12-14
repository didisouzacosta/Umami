// O mapa de pontos (E0.6.9): o arquivo gerado por scripts/build-world-map.ts e quem o lê.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';
import { buildWorldMap, serializeWorldMap } from '../../scripts/build-world-map';
import { ISO_COUNTRIES } from './constants';
import { findCountryAt, getMapSummary, MAP_HEIGHT, MAP_WIDTH, parseDots } from './world-map';
import { WORLD_MAP } from './world-map-data';

const DATA_FILE = 'src/lib/world-map-data.ts';
const CODES = Object.values(ISO_COUNTRIES).filter(code => code !== 'AQ');
const source = readFileSync(join(process.cwd(), DATA_FILE), 'utf8');

describe('arquivo gerado', () => {
  test('todo país, menos a Antártida, tem pelo menos um ponto e um centro dentro do mapa', () => {
    expect(Object.keys(WORLD_MAP).sort()).toEqual([...CODES].sort());

    for (const [code, { d, center }] of Object.entries(WORLD_MAP)) {
      expect(parseDots(d).length, code).toBeGreaterThan(0);

      for (const [x, y] of [...parseDots(d), center]) {
        expect(x, code).toBeGreaterThan(0);
        expect(x, code).toBeLessThan(MAP_WIDTH);
        expect(y, code).toBeGreaterThan(0);
        expect(y, code).toBeLessThan(MAP_HEIGHT);
      }
    }
  });

  test('cada ponto é de um país só', () => {
    const dots = Object.values(WORLD_MAP).flatMap(({ d }) => parseDots(d).map(String));

    expect(new Set(dots).size).toBe(dots.length);
  });

  test('o ponto de um país pequeno fica perto do lugar dele', () => {
    const distance = (a: string, b: string) =>
      Math.hypot(...WORLD_MAP[a].center.map((value, i) => value - WORLD_MAP[b].center[i]));

    expect(distance('SG', 'MY')).toBeLessThan(40);
    expect(distance('HK', 'TW')).toBeLessThan(40);
    expect(distance('MT', 'IT')).toBeLessThan(40);
    expect(distance('VA', 'IT')).toBeLessThan(20);
  });

  test('tem até 12 KB com gzip', () => {
    expect(gzipSync(source).length).toBeLessThanOrEqual(12 * 1024);
  });

  test('rodar o script de novo dá o mesmo arquivo', () => {
    expect(serializeWorldMap(buildWorldMap())).toBe(source);
  }, 60_000);
});

describe('parseDots', () => {
  test('lê a posição de cada ponto das sequências', () => {
    expect(parseDots('M0 0h2.1M3 1h.1')).toEqual([
      [5.5, 2.5],
      [10.5, 2.5],
      [15.5, 2.5],
      [20.5, 7.5],
    ]);
  });
});

describe('findCountryAt', () => {
  test('devolve o país do ponto, mesmo no vão entre dois pontos', () => {
    const [x, y] = WORLD_MAP.BR.center;

    expect(findCountryAt(x, y, 5)).toBe('BR');
    expect(findCountryAt(x + 2.5, y + 2.5, 5)).toBe('BR');
  });

  test('um país de um ponto só também é achado', () => {
    const [x, y] = WORLD_MAP.SG.center;

    expect(findCountryAt(x, y, 5)).toBe('SG');
  });

  test('longe de qualquer ponto não há país, e a distância maior do toque acha o mais perto', () => {
    expect(findCountryAt(250, 100, 5)).toBeUndefined();
    expect(findCountryAt(MAP_WIDTH * 10, 0, 5)).toBeUndefined();

    const [x, y] = WORLD_MAP.FK.center;
    expect(findCountryAt(x + 8, y, 5)).toBeUndefined();
    expect(findCountryAt(x + 8, y, 12)).toBe('FK');
  });
});

describe('getMapSummary', () => {
  const name = (code: string) => `País ${code}`;

  test('junta os cinco países com mais visitantes, em ordem', () => {
    const rows = ['AR', 'BR', 'CL', 'DE', 'ES', 'FR'].map((x, i) => ({ x, y: (i + 1) * 10 }));

    expect(getMapSummary(rows, ({ x, y }) => `${name(x)} ${y}`)).toBe(
      'País FR 60, País ES 50, País DE 40, País CL 30, País BR 20',
    );
  });

  test('sem dados fica vazio', () => {
    expect(getMapSummary([], ({ x }) => x)).toBe('');
  });
});
