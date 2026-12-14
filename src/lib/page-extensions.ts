const DEFAULT_EXTENSIONS = ['tsx', 'ts', 'jsx', 'js'];

/**
 * Extensões que o Next reconhece como rota. `page.dev.tsx` só é página no `next dev`: no build de
 * produção a extensão não está na lista, então a rota não existe e nada dela entra no bundle.
 */
export function getPageExtensions(nodeEnv: string | undefined = process.env.NODE_ENV): string[] {
  return nodeEnv === 'development' ? ['dev.tsx', ...DEFAULT_EXTENSIONS] : DEFAULT_EXTENSIONS;
}
