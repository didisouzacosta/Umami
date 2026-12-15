// Painel de autenticação (E2.1.1, UMR-115): as ondas e as bolinhas, conferidas contra o README e os
// quadros da L6 (design/l6-autenticacao/).
import { describe, expect, it } from 'vitest';
import {
  AUTH_PANEL_WIDTH,
  AUTH_WAVES,
  countVisibleDots,
  getDotAngles,
  getDotCenter,
} from './auth-panel';

// O painel de 1440: 696 × 868. Com a janela de 1024 × 768, 488 × 736.
const PANEL_1440 = { width: 696, height: 868 };
const PANEL_1024 = { width: 488, height: 736 };

describe('ondas', () => {
  it('quatro, do centro para fora, como na tabela do README', () => {
    expect(AUTH_PANEL_WIDTH).toBe(696);
    expect(
      AUTH_WAVES.map(({ size, opacity, delay, grow }) => [size, opacity, delay, grow]),
    ).toEqual([
      [340, 1, 0, 1.05],
      [600, 0.14, 0.6, 1.04],
      [860, 0.08, 1.2, 1.035],
      [1120, 0.06, 1.8, 1.03],
    ]);
  });

  it('a do centro não tem bolinhas; as outras têm 2, 3 e 5, de 16, 12 e 10 px', () => {
    expect(AUTH_WAVES.map(wave => wave.dots?.count ?? 0)).toEqual([0, 2, 3, 5]);
    expect(AUTH_WAVES.map(wave => wave.dots?.size ?? 0)).toEqual([0, 16, 12, 10]);
  });

  it('voltas de 63, 90 e 118 s, a cerca de 30 px/s na borda', () => {
    const orbits = AUTH_WAVES.filter(wave => wave.dots);
    expect(orbits.map(wave => wave.dots?.turn)).toEqual([63, 90, 118]);
    for (const wave of orbits) {
      const speed = (Math.PI * wave.size) / (wave.dots?.turn ?? 1);
      expect(Math.abs(speed - 30)).toBeLessThan(1);
    }
  });
});

describe('bolinhas', () => {
  it('ficam espaçadas por igual na onda', () => {
    for (const wave of AUTH_WAVES.filter(wave => wave.dots)) {
      const angles = getDotAngles(wave);
      const step = 360 / angles.length;
      angles.forEach((angle, index) => {
        expect(angle - angles[0]).toBeCloseTo(index * step);
      });
    }
  });

  // Centro de cada bolinha visível no quadro l6-painel (px do painel de 696).
  it.each([
    [1, 498, 608],
    [2, 101, 516],
    [3, 540, 342],
  ])('em repouso, a da onda %i fica onde o layout a desenhou', (index, x, y) => {
    const wave = AUTH_WAVES[index];
    const centers = getDotAngles(wave).map(angle => getDotCenter(wave, angle, 0, PANEL_1440));
    const nearest = centers.reduce((a, b) =>
      Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a,
    );
    expect(Math.abs(nearest.x - x)).toBeLessThanOrEqual(1);
    expect(Math.abs(nearest.y - y)).toBeLessThanOrEqual(1);
  });

  it('giram no sentido horário', () => {
    const wave = AUTH_WAVES[1];
    const [angle] = getDotAngles(wave);
    const start = getDotCenter(wave, angle, 0, PANEL_1440);
    const later = getDotCenter(wave, angle, 1, PANEL_1440);
    // A -60° (acima e à direita do centro), o sentido horário desce e vai para a direita.
    expect(later.x).toBeGreaterThan(start.x);
    expect(later.y).toBeGreaterThan(start.y);
  });

  it('voltam ao ponto de partida no fim da volta, sem salto', () => {
    for (const wave of AUTH_WAVES.filter(wave => wave.dots)) {
      const [angle] = getDotAngles(wave);
      const start = getDotCenter(wave, angle, 0, PANEL_1440);
      const end = getDotCenter(wave, angle, wave.dots?.turn ?? 0, PANEL_1440);
      expect(end.x).toBeCloseTo(start.x);
      expect(end.y).toBeCloseTo(start.y);
    }
  });

  it.each([
    ['1440', PANEL_1440],
    ['1024', PANEL_1024],
  ])(
    'sempre há pelo menos uma à vista no painel de %s, em repouso e com a onda crescida',
    (_, panel) => {
      // Até a volta da onda 4 terminar duas vezes, de quarto em quarto de segundo.
      for (let time = 0; time <= 236; time += 0.25) {
        expect(countVisibleDots(time, panel, 'rest'), `${time} s`).toBeGreaterThan(0);
        expect(countVisibleDots(time, panel, 'grown'), `${time} s`).toBeGreaterThan(0);
      }
    },
  );
});
