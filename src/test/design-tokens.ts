// Leitura do `design/tokens.json` (exportação das variáveis do FigCraft, coleção "Umami · Cores")
// para os testes de sincronia e contraste dos tokens. Só os testes importam este módulo.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface TokenColor {
  light: string;
  dark: string;
}

// O vitest roda a partir da raiz do repositório.
const TOKENS_PATH = join(process.cwd(), 'design/tokens.json');

const MODE_NAMES = { light: 'Claro', dark: 'Escuro' } as const;

function channel(value: number) {
  return Math.round(value * 255)
    .toString(16)
    .padStart(2, '0');
}

// RGBA de 0 a 1 → `#rrggbb`, ou `#rrggbbaa` quando a cor tem transparência.
export function rgbaToHex({ r, g, b, a }: Rgba) {
  const hex = `#${channel(r)}${channel(g)}${channel(b)}`;
  return a < 1 ? `${hex}${channel(a)}` : hex;
}

// Nome do token → hex nos modos Claro e Escuro.
export function readColorTokens(path = TOKENS_PATH): Record<string, TokenColor> {
  const { meta } = JSON.parse(readFileSync(path, 'utf8'));
  const tokens: Record<string, TokenColor> = {};

  for (const collection of Object.values<any>(meta.variableCollections)) {
    const modeId = (name: string) =>
      collection.modes.find((mode: any) => mode.name === name).modeId;
    const light = modeId(MODE_NAMES.light);
    const dark = modeId(MODE_NAMES.dark);

    for (const id of collection.variableIds) {
      const variable = meta.variables[id];
      if (variable.resolvedType !== 'COLOR') continue;
      tokens[variable.name] = {
        light: rgbaToHex(variable.valuesByMode[light]),
        dark: rgbaToHex(variable.valuesByMode[dark]),
      };
    }
  }

  return tokens;
}

// Hex `#rgb`, `#rrggbb` ou `#rrggbbaa` → canais de 0 a 255 (a transparência é ignorada).
function hexToRgb(hex: string) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map(c => c + c).join('') : value.slice(0, 6);
  return [0, 2, 4].map(i => Number.parseInt(full.slice(i, i + 2), 16));
}

function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Razão de contraste da WCAG 2 entre duas cores opacas.
export function contrastRatio(foreground: string, background: string) {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}
