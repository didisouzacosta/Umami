// Largura da barra atrás da linha da lista: a porcentagem, sem passar da linha.
export function getBarWidth(percent?: number) {
  return `${Math.min(100, Math.max(0, percent || 0))}%`;
}
