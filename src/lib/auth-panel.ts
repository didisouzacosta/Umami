// Desenho do painel de autenticação (E2.1.1, UMR-115): quatro ondas presas à base, do centro para
// fora, e as bolinhas das visitas girando na borda das três de fora. Fonte: o README e os quadros da
// L6 (design/l6-autenticacao/). Quem anima é o CSS (AuthPanel.module.css); aqui ficam os números,
// para o componente e os testes usarem os mesmos.

/** Largura do painel no quadro de 1440, em px: as medidas do desenho são frações dela. */
export const AUTH_PANEL_WIDTH = 696;

export interface AuthWave {
  /** Diâmetro, em px do painel de 696. */
  size: number;
  /** Opacidade do accent. */
  opacity: number;
  /** Atraso da respiração, em s: o movimento vai do centro para fora. */
  delay: number;
  /** Escala no fim da respiração (5 s para ir, 5 para voltar). */
  grow: number;
  dots?: {
    count: number;
    /** Diâmetro, em px do painel de 696. */
    size: number;
    /** Volta completa, em s: cerca de 30 px/s na borda. */
    turn: number;
    /** Ângulo da primeira bolinha em repouso, em graus, no sentido horário a partir das 3 h. */
    start: number;
  };
}

export const AUTH_WAVES: AuthWave[] = [
  { size: 340, opacity: 1, delay: 0, grow: 1.05 },
  {
    size: 600,
    opacity: 0.14,
    delay: 0.6,
    grow: 1.04,
    dots: { count: 2, size: 16, turn: 63, start: -60 },
  },
  {
    size: 860,
    opacity: 0.08,
    delay: 1.2,
    grow: 1.035,
    dots: { count: 3, size: 12, turn: 90, start: -125 },
  },
  {
    size: 1120,
    opacity: 0.06,
    delay: 1.8,
    grow: 1.03,
    dots: { count: 5, size: 10, turn: 118, start: -70 },
  },
];

/** Ângulos das bolinhas em repouso, espaçados por igual: sempre há uma à vista. */
export function getDotAngles(wave: AuthWave) {
  const { count = 0, start = 0 } = wave.dots ?? {};

  return Array.from({ length: count }, (_, index) => start + (index * 360) / count);
}

type PanelSize = { width: number; height: number };

/**
 * Centro de uma bolinha, em px do painel (origem no canto de cima à esquerda), `time` segundos depois
 * do início, com a onda na escala `scale`. O mesmo que o CSS faz: girar no sentido horário e crescer
 * junto com a onda.
 */
export function getDotCenter(
  wave: AuthWave,
  angle: number,
  time: number,
  panel: PanelSize,
  scale = 1,
) {
  const turn = wave.dots?.turn ?? Number.POSITIVE_INFINITY;
  const radians = ((angle + (360 * time) / turn) * Math.PI) / 180;
  const radius = ((wave.size / 2) * panel.width * scale) / AUTH_PANEL_WIDTH;

  return {
    x: panel.width / 2 + radius * Math.cos(radians),
    y: panel.height + radius * Math.sin(radians),
  };
}

/** Quantas bolinhas cabem inteiras no painel, com as ondas em repouso ou crescidas. */
export function countVisibleDots(time: number, panel: PanelSize, wave: 'rest' | 'grown') {
  return AUTH_WAVES.flatMap(item => {
    const half = ((item.dots?.size ?? 0) / 2) * (panel.width / AUTH_PANEL_WIDTH);
    const scale = wave === 'grown' ? item.grow : 1;

    return getDotAngles(item).filter(angle => {
      const { x, y } = getDotCenter(item, angle, time, panel, scale);
      return (
        x - half * scale >= 0 &&
        x + half * scale <= panel.width &&
        y - half * scale >= 0 &&
        y + half * scale <= panel.height
      );
    });
  }).length;
}
