// Mapa de pontos (E0.6.9), conferido contra a L4.3.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const FILE = 'src/components/metrics/DotMap.module.css';
const css = stripCssComments(readSource(FILE));
const rules = parseCssRules(css);
const map = (selector: string) =>
  rules.find(rule => rule.selector === selector)?.declarations ?? {};

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('pontos', () => {
  it('3,2 de diâmetro numa grade de 5, redondos', () => {
    // As medidas são da grade: uma célula vale 1.
    expect(map('.country')).toMatchObject({
      'stroke-width': '0.64',
      'stroke-linecap': 'round',
      'stroke-dasharray': '0 1',
    });
  });

  it('sem dados em border; com dados, o accent por cima', () => {
    expect(map('.map')['--map-dot']).toBe('var(--zen-border)');
    expect(map('.country').stroke).toBe(
      'color-mix(in srgb, var(--zen-primary) var(--map-share, 0%), var(--map-dot))',
    );
  });

  it('o país apontado fica em accent-hover', () => {
    expect(map('.country[data-active]').stroke).toBe('var(--ds-accent-hover)');
  });

  it('no mapa pequeno, os pontos sem dados ficam em border-strong, como no quadro de 375', () => {
    expect(css).toMatch(/@container[^{]*\{\s*\.svg\s*\{\s*--map-dot:\s*var\(--zen-border-strong\)/);
  });
});

it('legenda: caption em fg-subtle, com pontos de 8 px a cada 4', () => {
  expect(map('.legend')).toMatchObject({
    gap: 'calc(var(--spacing) * 2)',
    color: 'var(--ds-fg-subtle)',
    'font-size': 'var(--ds-text-caption)',
  });
  expect(map('.scale').gap).toBe('var(--spacing)');
  expect(map('.scale > span').width).toBe('calc(var(--spacing) * 2)');
});

it('o skeleton tem a proporção do mapa', () => {
  const skeleton = parseCssRules(readSource('src/components/ds/Skeleton.module.css'));
  expect(skeleton.find(rule => rule.selector === '.map')?.declarations).toMatchObject({
    'aspect-ratio': '728 / 369',
    'border-radius': 'var(--ds-radius-card)',
  });
});

it('o mapa antigo saiu: biblioteca, arquivo do mundo e CSS', () => {
  expect(readSource('package.json')).not.toContain('react-simple-maps');
  for (const file of ['public/datamaps.world.json', 'src/components/metrics/WorldMap.module.css']) {
    expect(existsSync(join(process.cwd(), file)), file).toBe(false);
  }
});
