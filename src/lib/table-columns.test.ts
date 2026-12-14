import { describe, expect, it } from 'vitest';
import { getColumnTrack } from './table-columns';

describe('getColumnTrack', () => {
  it('medida fixa vira o mínimo das células, e a coluna cresce até caber o nome', () => {
    expect(getColumnTrack('80px')).toEqual({
      track: 'minmax(max-content, 80px)',
      fixed: true,
      minWidth: '80px',
    });
  });

  it('fração mantém a divisão do espaço, com o conteúdo como mínimo', () => {
    expect(getColumnTrack('2fr')).toEqual({ track: '2fr', fixed: false });
  });

  it('sem largura é uma fração, como no zen', () => {
    expect(getColumnTrack()).toEqual({ track: '1fr', fixed: false });
  });

  it('minmax com mínimo em px passa o mínimo para as células e cresce até caber o nome', () => {
    expect(getColumnTrack('minmax(160px, 1fr)')).toEqual({
      track: 'minmax(max-content, 1fr)',
      fixed: true,
      minWidth: '160px',
    });
  });

  it('deixa passar o que não reconhece', () => {
    expect(getColumnTrack('auto')).toEqual({ track: 'auto', fixed: false });
  });
});
