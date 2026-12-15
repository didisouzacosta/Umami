export const HORIZONTAL_BAR_SIZE = 16;
const BAR_GAP = 8;
// O recuo e a linha de texto do eixo de valores.
export const VALUE_AXIS_HEIGHT = 24;

export function getHorizontalBarsHeight(rows: number) {
  return rows * (HORIZONTAL_BAR_SIZE + BAR_GAP) + VALUE_AXIS_HEIGHT;
}

/** O rótulo do eixo, com reticências quando não cabe. O nome inteiro aparece no tooltip. */
export function fitLabel(label: string, maxWidth: number, measure: (text: string) => number) {
  if (!label || measure(label) <= maxWidth) return label;

  const letters = [...label];

  while (letters.length && measure(`${letters.join('')}…`) > maxWidth) {
    letters.pop();
  }

  return `${letters.join('').trimEnd()}…`;
}
