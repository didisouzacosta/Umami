import { describe, expect, test } from 'vitest';
import { CHART_COLORS, THEME_COLORS } from './constants';
import { getSliceColor, getSliceSpacing, groupSlices } from './slices';

const items = (length: number) =>
  Array.from({ length }, (_, index) => ({ label: `item-${index + 1}`, count: 100 - index }));
const sum = (slices: { count: number }[]) => slices.reduce((total, { count }) => total + count, 0);

describe('groupSlices', () => {
  test('até 12 fatias, não agrupa', () => {
    const slices = groupSlices(items(12), { otherLabel: 'Outros' });

    expect(slices.map(({ label }) => label)).toEqual(items(12).map(({ label }) => label));
    expect(slices.some(({ isOther }) => isOther)).toBe(false);
  });

  test('da 13ª em diante vira "Outros", e a soma continua igual ao total', () => {
    const data = items(20);
    const slices = groupSlices(data, { otherLabel: 'Outros' });

    expect(slices).toHaveLength(13);
    expect(slices[12]).toMatchObject({
      label: 'Outros',
      count: sum(data.slice(12)),
      isOther: true,
    });
    expect(sum(slices)).toBe(sum(data));
  });

  test('a 13ª sozinha também vira "Outros"', () => {
    expect(groupSlices(items(13), { otherLabel: 'Outros' })[12]).toMatchObject({
      label: 'Outros',
      count: 88,
    });
  });

  test('o limite é um parâmetro: o UTM usa 8', () => {
    const slices = groupSlices(items(10), { limit: 8, otherLabel: 'Outros' });

    expect(slices).toHaveLength(9);
    expect(sum(slices)).toBe(sum(items(10)));
  });

  test('soma em "Outros" o que a lista não trouxe', () => {
    expect(groupSlices(items(2), { otherLabel: 'Outros', otherTotal: 30 })).toEqual([
      expect.objectContaining({ label: 'item-1' }),
      expect.objectContaining({ label: 'item-2' }),
      expect.objectContaining({ label: 'Outros', count: 30, isOther: true }),
    ]);
    expect(groupSlices(items(14), { otherLabel: 'Outros', otherTotal: 30 }).at(-1).count).toBe(
      88 + 87 + 30,
    );
  });

  test('sem sobra, não mostra uma fatia "Outros" vazia', () => {
    const data = [...items(12), { label: 'zero', count: 0 }];

    expect(groupSlices(data, { otherLabel: 'Outros' })).toHaveLength(12);
  });

  test('um item chamado "Outros" continua sendo um item', () => {
    const slices = groupSlices([{ label: 'Outros', count: 5 }], { otherLabel: 'Outros' });

    expect(slices).toEqual([{ label: 'Outros', count: 5, percent: 100 }]);
  });

  test('a porcentagem é sobre o total, com "Outros"', () => {
    const slices = groupSlices([{ label: 'a', count: 30 }], {
      otherLabel: 'Outros',
      otherTotal: 70,
    });

    expect(slices.map(({ percent }) => percent)).toEqual([30, 70]);
  });

  test('aceita número em texto, como o banco devolve, e lista vazia', () => {
    const data = [
      { label: 'a', count: '3' },
      { label: 'b', count: '1' },
    ];

    expect(groupSlices(data, { otherLabel: 'Outros' }).map(({ count }) => count)).toEqual([3, 1]);
    expect(groupSlices([], { otherLabel: 'Outros' })).toEqual([]);
    expect(groupSlices([{ label: 'a', count: 0 }], { otherLabel: 'Outros' })[0].percent).toBe(0);
  });
});

describe('getSliceColor', () => {
  test('segue a paleta até o limite e depois é o cinza de "Outros"', () => {
    expect(getSliceColor('light', 0)).toBe(CHART_COLORS.light[0]);
    expect(getSliceColor('light', 11)).toBe(CHART_COLORS.light[11]);
    expect(getSliceColor('light', 12)).toBe(THEME_COLORS.light.other);
    expect(getSliceColor('dark', 7, 8)).toBe(CHART_COLORS.dark[7]);
    expect(getSliceColor('dark', 8, 8)).toBe(THEME_COLORS.dark.other);
  });
});

describe('getSliceSpacing', () => {
  test('2 px entre as fatias; uma só fecha o círculo', () => {
    expect(getSliceSpacing([3, 1])).toBe(2);
    expect(getSliceSpacing([3, 0])).toBe(0);
    expect(getSliceSpacing([])).toBe(0);
  });
});
