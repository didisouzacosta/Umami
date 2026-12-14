// Gera src/lib/world-map-data.ts, o mapa de pontos do painel (E0.6.9, layout L4.3):
//
//   pnpm build:map
//
// Projeção Equal Earth, sem a Antártida, com um ponto a cada 5 px. O contorno dos países vem de
// scripts/data/world.geo.json. O que a grade não pega (ilhas e países pequenos) ganha um ponto na
// célula livre mais próxima. O d3-geo é só de desenvolvimento: o painel lê o arquivo pronto.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoContains, geoEqualEarth, geoPath } from 'd3-geo';
import { ISO_COUNTRIES } from '../src/lib/constants';
import { MAP_GRID, MAP_HEIGHT, MAP_ORIGIN, MAP_WIDTH } from '../src/lib/world-map';

type Point = [number, number];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(root, 'scripts/data/world.geo.json');
const OUTPUT = join(root, 'src/lib/world-map-data.ts');

// O mapa inteiro tem 840 px; o quadro corta 112 px de oceano à esquerda.
const WORLD_WIDTH = 840;
const CROP_LEFT = WORLD_WIDTH - MAP_WIDTH;
const COLUMNS = Math.floor((MAP_WIDTH - MAP_ORIGIN[0]) / MAP_GRID) + 1;
const ROWS = Math.floor((MAP_HEIGHT - MAP_ORIGIN[1]) / MAP_GRID) + 1;
// Um país pequeno só toma o ponto de um vizinho que continua reconhecível sem ele.
const MIN_DOTS_TO_SHARE = 4;

// O arquivo de origem traz a Somalilândia sem código. A localização por IP responde Somália.
const SOURCE_CODES: Record<string, string> = { ...ISO_COUNTRIES, '-99': 'SO' };

// Longitude e latitude dos países que o arquivo de origem não tem.
const SMALL_COUNTRIES: Record<string, Point> = {
  AD: [1.6, 42.5],
  AG: [-61.8, 17.1],
  AI: [-63.1, 18.2],
  AN: [-68.9, 12.2],
  AS: [-170.7, -14.3],
  AW: [-70, 12.5],
  AX: [20, 60.2],
  BB: [-59.5, 13.2],
  BH: [50.5, 26],
  BL: [-62.8, 17.9],
  BM: [-64.8, 32.3],
  BQ: [-68.3, 12.2],
  BV: [3.4, -54.4],
  CC: [96.9, -12.2],
  CK: [-159.8, -21.2],
  CV: [-23.6, 15.1],
  CW: [-69, 12.2],
  CX: [105.7, -10.5],
  DM: [-61.4, 15.4],
  FM: [158.2, 6.9],
  FO: [-6.9, 62],
  GD: [-61.7, 12.1],
  GG: [-2.6, 49.5],
  GI: [-5.4, 36.1],
  GP: [-61.6, 16.3],
  GS: [-36.8, -54.4],
  GU: [144.8, 13.4],
  HK: [114.2, 22.3],
  HM: [73.5, -53.1],
  IM: [-4.5, 54.2],
  IO: [72.4, -7.3],
  JE: [-2.1, 49.2],
  KI: [173, 1.4],
  KM: [43.3, -11.7],
  KN: [-62.7, 17.3],
  KY: [-81.3, 19.3],
  LC: [-61, 13.9],
  LI: [9.6, 47.1],
  MC: [7.4, 43.7],
  MF: [-63.1, 18.1],
  MH: [171.2, 7.1],
  MO: [113.5, 22.2],
  MP: [145.7, 15.2],
  MQ: [-61, 14.6],
  MS: [-62.2, 16.7],
  MT: [14.4, 35.9],
  MU: [57.6, -20.3],
  MV: [73.5, 4.2],
  NF: [168, -29],
  NR: [166.9, -0.5],
  NU: [-169.9, -19.1],
  PF: [-149.4, -17.7],
  PM: [-56.3, 46.9],
  PN: [-130.1, -25.1],
  PW: [134.5, 7.5],
  RE: [55.5, -21.1],
  SC: [55.5, -4.7],
  SG: [103.8, 1.4],
  SH: [-5.7, -16],
  SJ: [16, 78.5],
  SM: [12.5, 43.9],
  ST: [6.6, 0.2],
  SX: [-63.1, 18],
  TC: [-71.8, 21.8],
  TK: [-171.8, -9.2],
  TO: [-175.2, -21.2],
  TV: [179.2, -8.5],
  UM: [166.6, 19.3],
  VA: [12.5, 41.9],
  VC: [-61.2, 13.2],
  VG: [-64.6, 18.4],
  VI: [-64.9, 18.3],
  WF: [-176.2, -13.3],
  WS: [-172.1, -13.8],
  YT: [45.2, -12.8],
};

const toPoint = (column: number, row: number): Point => [
  MAP_ORIGIN[0] + column * MAP_GRID,
  MAP_ORIGIN[1] + row * MAP_GRID,
];

const round = (value: number) => Math.round(value * 10) / 10;

/** O maior pedaço do país: o centro dos Estados Unidos não pode ir para o lado do Alasca. */
function largestPolygon(feature: any, path: any) {
  const { type, coordinates } = feature.geometry;
  const polygons = type === 'MultiPolygon' ? coordinates : [coordinates];

  return polygons
    .map(polygon => ({ type: 'Polygon', coordinates: polygon }))
    .reduce((a, b) => (path.area(b) > path.area(a) ? b : a));
}

export function buildWorldMap() {
  const source = JSON.parse(readFileSync(SOURCE, 'utf8'));
  const features = source.features.filter(({ id }) => SOURCE_CODES[id] !== 'AQ');
  const projection = geoEqualEarth().fitWidth(WORLD_WIDTH, {
    type: 'FeatureCollection',
    features,
  });
  const [x, y] = projection.translate();
  projection.translate([x - CROP_LEFT, y]);
  const path = geoPath(projection);

  const owners = new Map<string, string>();
  const key = (column: number, row: number) => `${column},${row}`;
  const counts = new Map<string, number>();
  const count = (code: string) => counts.get(code) ?? 0;
  const assign = (cell: string, code: string) => {
    const previous = owners.get(cell);
    if (previous) counts.set(previous, count(previous) - 1);
    owners.set(cell, code);
    counts.set(code, count(code) + 1);
  };

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const point = toPoint(column, row);
      const coordinates = projection.invert(point);
      const back = projection(coordinates);

      // Fora do globo, a conta inversa cai do outro lado dele.
      if (Math.hypot(back[0] - point[0], back[1] - point[1]) > 0.01) continue;

      const feature = features.find(item => geoContains(item, coordinates));
      if (feature) assign(key(column, row), SOURCE_CODES[feature.id]);
    }
  }

  const wanted = new Map<string, Point[]>();
  for (const feature of features) {
    if (feature.id === '-99') continue;
    wanted.set(SOURCE_CODES[feature.id], [path.centroid(largestPolygon(feature, path))]);
  }
  for (const [code, [longitude, latitude]] of Object.entries(SMALL_COUNTRIES)) {
    // O Pacífico a leste do corte também pode aparecer do outro lado, dando a volta no globo.
    const point = projection([longitude, latitude]);
    const turn = projection([180, latitude])[0] - projection([-180, latitude])[0];
    wanted.set(code, [point, [point[0] + turn, point[1]]]);
  }

  const small = new Set<string>();
  for (const [code, places] of wanted) {
    if (count(code) > 0) continue;

    let best: { cell: string; distance: number } | undefined;
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const cell = key(column, row);
        const owner = owners.get(cell);
        if (owner && (small.has(owner) || count(owner) < MIN_DOTS_TO_SHARE)) continue;

        const point = toPoint(column, row);
        const distance = Math.min(
          ...places.map(place => Math.hypot(place[0] - point[0], place[1] - point[1])),
        );
        if (!best || distance < best.distance) best = { cell, distance };
      }
    }

    assign(best.cell, code);
    small.add(code);
  }

  const codes = [...wanted.keys()].sort();

  return codes.map(code => {
    const cells = [...owners]
      .filter(([, owner]) => owner === code)
      .map(([cell]) => cell.split(',').map(Number) as Point)
      .sort((a, b) => a[1] - b[1] || a[0] - b[0]);

    const runs: { column: number; row: number; length: number }[] = [];
    for (const [column, row] of cells) {
      const last = runs.at(-1);
      if (last?.row === row && last.column + last.length === column) last.length++;
      else runs.push({ column, row, length: 1 });
    }

    // O 0,1 a mais garante o último ponto do traço.
    const d = runs
      .map(({ column, row, length }) => `M${column} ${row}h${length > 1 ? length - 1 : ''}.1`)
      .join('');

    // O centro fica sempre sobre o próprio país: o meio de um arquipélago pode cair no mar.
    const [target] = wanted.get(code);
    const distance = ([px, py]: Point) => Math.hypot(px - target[0], py - target[1]);
    const nearest = cells
      .map(([column, row]) => toPoint(column, row))
      .reduce((a, b) => (distance(b) < distance(a) ? b : a));
    const center = distance(nearest) > MAP_GRID || cells.length === 1 ? nearest : target;

    return { code, d, center: center.map(round) as Point };
  });
}

export function serializeWorldMap(countries: ReturnType<typeof buildWorldMap>) {
  const rows = countries.map(
    ({ code, d, center }) => `  ${code}: { center: [${center.join(', ')}], d: '${d}' },`,
  );

  return `// Gerado por scripts/build-world-map.ts (pnpm build:map). Não edite à mão.
// biome-ignore format: uma linha por país.
export const WORLD_MAP: Record<string, { center: [number, number]; d: string }> = {
${rows.join('\n')}
};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const content = serializeWorldMap(buildWorldMap());
  writeFileSync(OUTPUT, content);
  console.log(`${OUTPUT}: ${content.length} bytes`);
}
