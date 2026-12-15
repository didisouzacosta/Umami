// Seletor de tema (E3.4.2): o segmentado do ds (E0.3.3), com texto e sem ícone, em todo o app (link
// do site, link do quadro e Preferências). Nos quadros da L7.3 e da L11.1 ele ocupa a largura toda,
// com as opções do mesmo tamanho; uma palavra longa não é cortada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/components/input/ThemeModeSelector.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

const component = () =>
  readFileSync(join(process.cwd(), 'src/components/input/ThemeModeSelector.tsx'), 'utf8');

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(CSS));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('segmentado', () => {
  it('usa o ToggleGroup do ds, com texto e sem ícone', () => {
    const code = component();
    expect(code).toContain('<ToggleGroup');
    expect(code).toContain('<ToggleGroupItem');
    expect(code).not.toMatch(/<Icon|Sun|Moon|Monitor/);
  });

  it('a ordem das opções vem do getThemeModes', () => {
    expect(component()).toContain('getThemeModes(includeSystem)');
  });

  it('ocupa a largura toda', () => {
    expect(rule('.selector')).toMatchObject({ display: 'flex', width: '100%' });
  });

  it('opções do mesmo tamanho, sem cortar o texto', () => {
    expect(rule('.option')).toMatchObject({ flex: '1 1 0', 'min-width': 'max-content' });
  });
});
