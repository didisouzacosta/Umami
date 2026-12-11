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
