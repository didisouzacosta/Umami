import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Lê o design/tokens.json (exportação das variáveis do FigCraft) para os testes
// conferirem as constantes do app contra o design system. Só para testes.

export type ThemeMode = 'light' | 'dark';

type RGBA = { r: number; g: number; b: number; a: number };

type TokensFile = {
  meta: {
    variableCollections: Record<
      string,
      { name: string; modes: { modeId: string; name: string }[] }
    >;
    variables: Record<
      string,
      {
        name: string;
        resolvedType: string;
        variableCollectionId: string;
        valuesByMode: Record<string, RGBA>;
      }
    >;
  };
};

const COLLECTION_NAME = 'Umami · Cores';

const MODE_NAMES: Record<ThemeMode, string> = { light: 'Claro', dark: 'Escuro' };

export function rgbaToHex({ r, g, b, a }: RGBA): string {
  const toHex = (n: number) =>
    Math.round(n * 255)
      .toString(16)
      .padStart(2, '0');

  const alpha = Math.round(a * 255);

  return `#${toHex(r)}${toHex(g)}${toHex(b)}${alpha < 255 ? toHex(a) : ''}`;
}

export function parseTokens(file: TokensFile): Record<ThemeMode, Record<string, string>> {
  const [collectionId, collection] =
    Object.entries(file.meta.variableCollections).find(
      ([, { name }]) => name === COLLECTION_NAME,
    ) ?? [];

  if (!collection) {
    throw new Error(`Coleção "${COLLECTION_NAME}" não encontrada no tokens.json`);
  }

  const modeId = (mode: ThemeMode) => {
    const found = collection.modes.find(({ name }) => name === MODE_NAMES[mode]);

    if (!found) {
      throw new Error(`Modo "${MODE_NAMES[mode]}" não encontrado no tokens.json`);
    }

    return found.modeId;
  };

  const result: Record<ThemeMode, Record<string, string>> = { light: {}, dark: {} };

  for (const variable of Object.values(file.meta.variables)) {
    if (variable.resolvedType !== 'COLOR' || variable.variableCollectionId !== collectionId)
      continue;

    for (const mode of ['light', 'dark'] as ThemeMode[]) {
      result[mode][variable.name] = rgbaToHex(variable.valuesByMode[modeId(mode)]);
    }
  }

  return result;
}

export function loadColorTokens(): Record<ThemeMode, Record<string, string>> {
  const file = JSON.parse(readFileSync(join(process.cwd(), 'design', 'tokens.json'), 'utf8'));

  return parseTokens(file);
}

// Hex `#rgb`, `#rrggbb` ou `#rrggbbaa` → canais de 0 a 255 (a transparência é ignorada).
function hexToRgb(hex: string) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map(c => c + c).join('') : value.slice(0, 6);
  return [0, 2, 4].map(i => Number.parseInt(full.slice(i, i + 2), 16));
}

// Luminância relativa da WCAG 2 (0 = preto, 1 = branco).
export function relativeLuminance(hex: string) {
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
