// Código de rastreamento de um site (E3.1.3): o mesmo script em Configurações e no modal "Adicionar
// site". O visual está em `WebsiteTrackingCode` e em `WebsiteAddButton`.

const SCRIPT_NAME = 'script.js';

export interface TrackingCodeOptions {
  websiteId: string;
  /** `TRACKER_SCRIPT_NAME`: lista separada por vírgula; vale o primeiro nome. */
  trackerScriptName?: string;
  cloudMode?: boolean;
  cloudUrl?: string;
  /** `BASE_PATH`. */
  basePath?: string;
  /** Host próprio de quem chama; vence o endereço da janela. */
  hostUrl?: string;
  /** `window.location.origin`. */
  origin?: string;
}

/** Endereço do script: o nome que começa com `http` já é a URL inteira. */
export function getTrackingScriptUrl({
  trackerScriptName,
  cloudMode,
  cloudUrl,
  basePath,
  hostUrl,
  origin,
}: Omit<TrackingCodeOptions, 'websiteId'>) {
  const name = trackerScriptName?.split(',')[0].trim() || SCRIPT_NAME;

  if (name.startsWith('http')) {
    return name;
  }

  if (cloudMode) {
    return `${cloudUrl}/${name}`;
  }

  return `${hostUrl || origin || ''}${basePath || ''}/${name}`;
}

export function getTrackingCode({ websiteId, ...options }: TrackingCodeOptions) {
  return `<script defer src="${getTrackingScriptUrl(options)}" data-website-id="${websiteId}"></script>`;
}

/** Quanto tempo o botão fica em "Copiado" antes de voltar a "Copiar". */
export const COPIED_DURATION = 2000;

export function getCopyButton(isCopied: boolean, texts: { copy: string; copied: string }) {
  return { label: isCopied ? texts.copied : texts.copy, showCheck: isCopied };
}
