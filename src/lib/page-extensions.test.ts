import { describe, expect, it } from 'vitest';
import { getPageExtensions } from './page-extensions';

// Cada extensão vira `page.<ext>`: `page.dev.tsx` só é rota quando `dev.tsx` está na lista.
describe('getPageExtensions', () => {
  it('liga as páginas de desenvolvimento no next dev', () => {
    expect(getPageExtensions('development')).toContain('dev.tsx');
  });

  it.each(['production', 'test', '', undefined])('não liga com NODE_ENV=%s', nodeEnv => {
    expect(getPageExtensions(nodeEnv)).toEqual(['tsx', 'ts', 'jsx', 'js']);
  });

  it('mantém as extensões padrão do Next no desenvolvimento', () => {
    expect(getPageExtensions('development')).toEqual(
      expect.arrayContaining(['tsx', 'ts', 'jsx', 'js']),
    );
  });
});
