import { colord } from 'colord';
import { CHART_COLORS, THEME_COLORS } from '@/lib/constants';

export function hex6(str: string) {
  let h = 0x811c9dc5; // FNV-1a 32-bit offset
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h >>> 0) * 0x01000193; // FNV prime
  }
  // use lower 24 bits; pad to 6 hex chars
  return ((h >>> 0) & 0xffffff).toString(16).padStart(6, '0');
}

export const pick = (num: number, arr: any[]) => {
  return arr[num % arr.length];
};

export function clamp(num: number, min: number, max: number) {
  return num < min ? min : num > max ? max : num;
}

export function hex2RGB(color: string, min: number = 0, max: number = 255) {
  const c = color.replace(/^#/, '');
  const diff = max - min;

  const normalize = (num: number) => {
    return Math.floor((num / 255) * diff + min);
  };

  const r = normalize(parseInt(c.substring(0, 2), 16));
  const g = normalize(parseInt(c.substring(2, 4), 16));
  const b = normalize(parseInt(c.substring(4, 6), 16));

  return { r, g, b };
}

export function rgb2Hex(r: number, g: number, b: number, prefix = '') {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');

  return `${prefix}${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getPastel(color: string, factor: number = 0.5, prefix = '') {
  let { r, g, b } = hex2RGB(color);

  r = Math.floor((r + 255 * factor) / (1 + factor));
  g = Math.floor((g + 255 * factor) / (1 + factor));
  b = Math.floor((b + 255 * factor) / (1 + factor));

  return rgb2Hex(r, g, b, prefix);
}

export function getColor(seed: string, min: number = 0, max: number = 255) {
  const color = hex6(seed);
  const { r, g, b } = hex2RGB(color, min, max);

  return rgb2Hex(r, g, b);
}

export function getThemeColors(theme: string) {
  const { primary, text, line, fill } = THEME_COLORS[theme];
  const primaryColor = colord(THEME_COLORS[theme].primary);
  const getBarColors = (alpha: number, hoverAlpha: number) => {
    const color = primaryColor.alpha(alpha).toRgbString();
    const hoverColor = primaryColor.alpha(hoverAlpha).toRgbString();

    return {
      backgroundColor: color,
      borderColor: color,
      hoverBackgroundColor: hoverColor,
      hoverBorderColor: hoverColor,
    };
  };

  return {
    colors: {
      theme: {
        ...THEME_COLORS[theme],
      },
      chart: {
        text,
        line,
        // Visitantes na frente, em accent cheio; visualizações atrás, a 40%.
        visitors: getBarColors(1, 0.85),
        views: getBarColors(0.4, 0.55),
        // O período anterior, em linha, na cor da série que ele compara.
        compare: {
          visitors: primaryColor.toRgbString(),
          views: primaryColor.alpha(0.5).toRgbString(),
        },
      },
      map: {
        baseColor: primary,
        fillColor: fill,
        strokeColor: primary,
        hoverColor: primary,
      },
    },
  };
}

// A cor da série pelo lugar dela na paleta do tema. Depois da última cor vem o cinza: a paleta
// nunca se repete.
export function getChartColor(theme: string, index: number): string {
  return CHART_COLORS[theme][index] ?? THEME_COLORS[theme].other;
}

// As cores da barra empilhada. O cinza fica opaco, porque a 60% ele some no fundo.
export function getChartBarColors(theme: string, index: number) {
  const color = getChartColor(theme, index);
  const alpha = (value: number) =>
    index < CHART_COLORS[theme].length ? colord(color).alpha(value).toRgbString() : color;

  return { backgroundColor: alpha(0.6), borderColor: alpha(0.7) };
}

// O lugar de cada série na paleta, escolhido pelo nome: a cor segue a série quando a ordem muda.
// Quem fica sem lugar livre recebe um índice fora da paleta (cinza).
export function getChartColorIndexes(names: string[]): Record<string, number> {
  const size = CHART_COLORS.light.length;
  const used = new Set<number>();
  const hashes = names.map(name => ({ name, hash: parseInt(hex6(name), 16) }));

  return Object.fromEntries(
    hashes
      .sort((a, b) => a.hash - b.hash)
      .map(({ name, hash }) => {
        const start = (hash >>> 4) % size;
        const free = Array.from({ length: size }, (_, i) => (start + i) % size).find(
          index => !used.has(index),
        );
        const index = free ?? size;
        used.add(index);
        return [name, index];
      }),
  );
}

// Intensidade do país com menos tráfego: a fração do caminho entre o fundo "sem dados" e o accent.
const MAP_MIN_INTENSITY = 0.3;

// Cor do país no mapa-múndi: interpola do fundo "sem dados" (fillColor) até a cor de base,
// para que qualquer tráfego se distinga do fundo e mais tráfego dê cor mais intensa nos dois temas.
export function getMapFillColor(fillColor: string, baseColor: string, percent: number) {
  const share = Number.isFinite(percent) ? clamp(percent, 0, 100) / 100 : 0;
  const t = MAP_MIN_INTENSITY + (1 - MAP_MIN_INTENSITY) * share;
  const from = hex2RGB(fillColor);
  const to = hex2RGB(baseColor);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t);

  return rgb2Hex(mix(from.r, to.r), mix(from.g, to.g), mix(from.b, to.b), '#');
}
