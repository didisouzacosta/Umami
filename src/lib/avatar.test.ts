import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getAvatarColor, getInitials } from './avatar';

describe('getInitials', () => {
  it('usa a primeira letra do primeiro e do último nome', () => {
    expect(getInitials('Ana Costa')).toBe('AC');
    expect(getInitials('ana maria da costa')).toBe('AC');
  });

  it('usa uma letra quando há um nome só', () => {
    expect(getInitials('umami')).toBe('U');
    expect(getInitials('loja.exemplo.com.br')).toBe('L');
  });

  it('ignora espaços e aceita vazio', () => {
    expect(getInitials('  Ana   Costa  ')).toBe('AC');
    expect(getInitials('')).toBe('');
    expect(getInitials(undefined)).toBe('');
  });

  it('não quebra caracteres de dois códigos', () => {
    expect(getInitials('🦊 Raposa')).toBe('🦊R');
  });
});

describe('getAvatarColor', () => {
  // Aleatórios como um UUID, mas iguais a cada execução.
  const ids = Array.from({ length: 600 }, (_, i) =>
    createHash('sha256').update(String(i)).digest('hex').slice(0, 32),
  );

  it('dá sempre a mesma cor para o mesmo ID', () => {
    expect(getAvatarColor(ids[0])).toBe(getAvatarColor(ids[0]));
  });

  it('sai da paleta dos gráficos, por token, para mudar com o tema', () => {
    for (const id of ids) {
      expect(getAvatarColor(id)).toMatch(/^var\(--ds-chart-(?:[1-9]|1[0-2])\)$/);
    }
  });

  it('usa as 12 cores, sem concentrar em poucas', () => {
    const uses = new Map<string, number>();
    for (const color of ids.map(getAvatarColor)) uses.set(color, (uses.get(color) ?? 0) + 1);

    expect(uses.size).toBe(12);
    // A média é 50 por cor.
    for (const count of uses.values()) expect(count).toBeLessThan(120);
  });

  it('aceita um ID que ainda não carregou', () => {
    expect(getAvatarColor(undefined)).toMatch(/^var\(--ds-chart-/);
  });
});
