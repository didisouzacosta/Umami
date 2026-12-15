export const SPARKLINE_WIDTH = 88;
export const SPARKLINE_HEIGHT = 24;
// A linha tem 2 px: sem a folga, metade dela sumiria no topo e no pé.
const PADDING = 2;

/** Os pontos da linha e da área do minigráfico, na escala de zero ao maior valor. */
export function getSparkline(values: number[] = []) {
  if (!values.length) return null;

  // Um valor só vira uma linha reta.
  const points = values.length === 1 ? [values[0], values[0]] : values;
  const max = Math.max(...points, 0);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const line = points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * SPARKLINE_WIDTH;
      const y =
        SPARKLINE_HEIGHT - PADDING - ((value - min) / range) * (SPARKLINE_HEIGHT - PADDING * 2);

      return `${x},${y}`;
    })
    .join(' ');

  return {
    line,
    area: `0,${SPARKLINE_HEIGHT} ${line} ${SPARKLINE_WIDTH},${SPARKLINE_HEIGHT}`,
  };
}
