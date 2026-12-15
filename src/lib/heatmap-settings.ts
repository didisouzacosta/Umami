// Cartão "Mapas de calor" das configurações do site (E3.3.1, UMR-195), conforme a L7.2. O visual está
// em `WebsiteReplaySettings`. O replay saiu da tela, mas não da API (UMI-43): o envio continua
// levando os campos de replay já gravados.
import { getRecorderConfig, type RecorderConfig } from './recorder';

const RECORDER_NAME = 'recorder.js';

/** O slider anda em porcentagem inteira; o valor gravado continua em fração (0,15). */
export const HEATMAP_SAMPLE_RATE = { min: 5, max: 100, step: 5, default: 0.15 } as const;

// Os mesmos padrões de hoje para o replay, mandados quando o site ainda não tem nada gravado.
const REPLAY_DEFAULTS = {
  sampleRate: 0.15,
  maskLevel: 'moderate',
  maxDuration: 300000,
  blockSelector: '',
} as const;

export interface HeatmapSettings {
  enabled: boolean;
  /** Fração, de 0,05 a 1. */
  sampleRate: number;
}

export function getHeatmapSettings(replayConfig: unknown): HeatmapSettings {
  const config = getRecorderConfig(replayConfig);

  return {
    enabled: config.heatmapEnabled === true,
    sampleRate: config.heatmapSampleRate ?? HEATMAP_SAMPLE_RATE.default,
  };
}

/** 0,15 → 15. Arredonda o erro de ponto flutuante (0,05 × 3). */
export function toSamplePercent(rate: number) {
  return Math.round(rate * 100);
}

/** 15 → 0,15. O slider devolve um número ou uma lista; vale o primeiro. */
export function fromSamplePercent(percent: number | readonly number[]) {
  const value = Array.isArray(percent) ? percent[0] : (percent as number);

  return Math.round(value) / 100;
}

/** "15%", no formato do idioma. */
export function formatSampleRate(rate: number, locale?: string) {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(
    toSamplePercent(rate) / 100,
  );
}

/**
 * O `replayConfig` do envio: o gravado, com a chave e a amostragem do mapa de calor por cima. Os campos
 * de replay vão como estão (ou com os padrões de hoje), para a API não ligar nem desligar o replay.
 */
export function getNextRecorderConfig(stored: unknown, heatmap: HeatmapSettings): RecorderConfig {
  const config = getRecorderConfig(stored);

  return {
    ...config,
    replayEnabled: config.replayEnabled === true,
    sampleRate: config.sampleRate ?? REPLAY_DEFAULTS.sampleRate,
    maskLevel: config.maskLevel ?? REPLAY_DEFAULTS.maskLevel,
    maxDuration: config.maxDuration ?? REPLAY_DEFAULTS.maxDuration,
    blockSelector: config.blockSelector ?? REPLAY_DEFAULTS.blockSelector,
    heatmapEnabled: heatmap.enabled,
    heatmapSampleRate: heatmap.sampleRate,
  };
}

/**
 * A chave grava na hora. Se a gravação falhar, volta ao valor anterior. Devolve se gravou.
 * `save` rejeita quando a API falha.
 */
export async function toggleHeatmap({
  value,
  previous,
  stored,
  sampleRate,
  setEnabled,
  save,
}: {
  value: boolean;
  previous: boolean;
  stored: unknown;
  sampleRate: number;
  setEnabled: (value: boolean) => void;
  save: (config: RecorderConfig) => Promise<unknown>;
}) {
  setEnabled(value);

  try {
    await save(getNextRecorderConfig(stored, { enabled: value, sampleRate }));
    return true;
  } catch {
    setEnabled(previous);
    return false;
  }
}

export interface RecorderCodeOptions {
  websiteId: string;
  cloudMode?: boolean;
  cloudUrl?: string;
  /** `BASE_PATH`. */
  basePath?: string;
  /** `window.location.origin`. */
  origin?: string;
}

/** O script do gravador, com a mesma URL de antes da L7.2. */
export function getRecorderCode({
  websiteId,
  cloudMode,
  cloudUrl,
  basePath,
  origin,
}: RecorderCodeOptions) {
  const url = cloudMode
    ? `${cloudUrl}/${RECORDER_NAME}`
    : `${origin || ''}${basePath || ''}/${RECORDER_NAME}`;

  return `<script defer src="${url}" data-website-id="${websiteId}"></script>`;
}
