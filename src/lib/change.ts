export type Change = {
  direction: 'up' | 'down' | 'flat';
  tone: 'positive' | 'negative' | 'neutral';
};

/** A seta diz o sentido e o tom diz se é bom. `lowerIsBetter` inverte o tom (taxa de rejeição). */
export function getChange(value?: number, lowerIsBetter = false): Change {
  if (!value) return { direction: 'flat', tone: 'neutral' };

  const up = value > 0;

  return {
    direction: up ? 'up' : 'down',
    tone: up === lowerIsBetter ? 'negative' : 'positive',
  };
}
