// Lê as regras de um arquivo de CSS do projeto, para os testes conferirem o visual contra o layout.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type CssRule = { selector: string; declarations: Record<string, string> };

/** Conteúdo do arquivo (caminho a partir da raiz do repositório), ou vazio quando não existe. */
export function readSource(path: string) {
  // O vitest roda a partir da raiz do repositório.
  const file = join(process.cwd(), path);
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}

export const stripCssComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

export function parseCssRules(css: string): CssRule[] {
  return [...stripCssComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    // O formatador quebra linhas dentro dos parênteses.
    selector: selector
      .replace(/\s+/g, ' ')
      .replace(/\( | \)/g, m => m.trim())
      .trim(),
    declarations: Object.fromEntries(
      [...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
        name,
        value.replace(/\s+/g, ' ').trim(),
      ]),
    ),
  }));
}
