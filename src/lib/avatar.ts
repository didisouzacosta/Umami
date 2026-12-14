import { hex6 } from '@/lib/colors';

const PALETTE_SIZE = 12;

// Primeira letra do primeiro e do último nome: "Ana Maria Costa" → "AC".
export function getInitials(name = '') {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;

  // Array.from separa por caractere: um emoji ocupa dois códigos.
  return ends.map(word => Array.from(word)[0]?.toUpperCase() ?? '').join('');
}

// A mesma cor para o mesmo ID, da paleta dos gráficos (src/app/theme.css). Vale a posição do hash
// na faixa, e não o resto da divisão: os últimos bits do hex6 se repetem.
export function getAvatarColor(id = '') {
  const position = Number.parseInt(hex6(id), 16) / 2 ** 24;

  return `var(--ds-chart-${Math.floor(position * PALETTE_SIZE) + 1})`;
}
