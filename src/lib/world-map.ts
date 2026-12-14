// O mapa de pontos (E0.6.9). A forma dos países vem de world-map-data.ts, gerado por
// scripts/build-world-map.ts.
import { WORLD_MAP } from './world-map-data';

type Point = [number, number];

// As medidas do quadro da L4.3: um ponto a cada 5 px, a partir do primeiro.
export const MAP_WIDTH = 728;
export const MAP_HEIGHT = 369;
export const MAP_GRID = 5;
export const MAP_ORIGIN: Point = [5.5, 2.5];

/** Os pontos de um traço: `M3 1h4.1` são 5 pontos a partir da coluna 3, na linha 1. */
export function parseDots(d: string): Point[] {
  return [...d.matchAll(/M(\d+) (\d+)h([\d.]+)/g)].flatMap(([, column, row, length]) =>
    Array.from(
      { length: Math.floor(Number(length)) + 1 },
      (_, index): Point => [
        MAP_ORIGIN[0] + (Number(column) + index) * MAP_GRID,
        MAP_ORIGIN[1] + Number(row) * MAP_GRID,
      ],
    ),
  );
}

let dots: { code: string; point: Point }[];

/** O país do ponto mais próximo, a até `radius` de distância, nas medidas do mapa. */
export function findCountryAt(x: number, y: number, radius: number): string | undefined {
  dots ??= Object.entries(WORLD_MAP).flatMap(([code, { d }]) =>
    parseDots(d).map(point => ({ code, point })),
  );

  let found: string | undefined;
  let nearest = radius;

  for (const { code, point } of dots) {
    const distance = Math.hypot(point[0] - x, point[1] - y);
    if (distance <= nearest) {
      nearest = distance;
      found = code;
    }
  }

  return found;
}

const SUMMARY_SIZE = 5;

/** Os países com mais visitantes em texto, para quem não vê o mapa. */
export function getMapSummary<T extends { y: number }>(rows: T[], describe: (row: T) => string) {
  return [...rows]
    .sort((a, b) => b.y - a.y)
    .slice(0, SUMMARY_SIZE)
    .map(describe)
    .join(', ');
}
