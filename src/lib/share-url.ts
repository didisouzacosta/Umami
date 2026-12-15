// A URL pública de um link de compartilhamento, a mesma na lista (`SharedSharesTable`) e no
// formulário (`ShareEditForm`).

export interface ShareUrlOptions {
  cloudMode?: boolean;
  /** `process.env.cloudUrl`, usado só no Cloud. */
  cloudUrl?: string;
  /** `window.location.origin`; vazio no servidor. */
  origin?: string;
  /** `process.env.basePath` (o `BASE_PATH` do build). */
  basePath?: string;
}

/** No Cloud, `{cloudUrl}/share/{slug}`; fora dele, `{origin}{basePath}/share/{slug}`. */
export function getShareUrl(
  slug: string,
  { cloudMode, cloudUrl = '', origin = '', basePath = '' }: ShareUrlOptions,
) {
  const path = `/share/${slug}`;

  return cloudMode ? `${cloudUrl}${path}` : `${origin}${basePath}${path}`;
}

/** O link como a lista mostra: sem `https://` nem `http://`. */
export function getShareDisplayUrl(url: string) {
  return url.replace(/^https?:\/\//i, '');
}
