// Online agora (E0.6.10): marcador do mapa e painel, conferidos contra a L4.3.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const MAP = stripCssComments(readSource('src/components/metrics/DotMap.module.css'));
const PANEL = stripCssComments(readSource('src/components/metrics/OnlinePanel.module.css'));
const rule = (css: string, selector: string) =>
  parseCssRules(css).find(item => item.selector === selector)?.declarations ?? {};
const NO_LOOSE_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i;

it('só usa tokens: nenhuma cor solta', () => {
  expect(PANEL).not.toBe('');
  expect(MAP).not.toMatch(NO_LOOSE_COLOR);
  expect(PANEL).not.toMatch(NO_LOOSE_COLOR);
});

describe('marcador online', () => {
  it('a camada cobre o mapa e só os marcadores recebem o ponteiro', () => {
    expect(rule(MAP, '.canvas').position).toBe('relative');
    expect(rule(MAP, '.markers')).toMatchObject({ position: 'absolute', 'pointer-events': 'none' });
    expect(rule(MAP, '.marker')['pointer-events']).toBe('auto');
  });

  it('a área de toque tem 28 px, maior que os 24 mínimos', () => {
    expect(rule(MAP, '.marker')).toMatchObject({
      width: 'calc(var(--spacing) * 7)',
      height: 'calc(var(--spacing) * 7)',
    });
  });

  it('P, M e G: halo de 16, 20 e 28; ponto de 4, 6 e 8; anel de 1, 1 e 2', () => {
    expect(rule(MAP, '.markerShape[data-size="small"]')).toMatchObject({
      '--marker-halo': 'calc(var(--spacing) * 4)',
      '--marker-dot': 'var(--spacing)',
      '--marker-ring': '1px',
    });
    expect(rule(MAP, '.markerShape[data-size="medium"]')).toMatchObject({
      '--marker-halo': 'calc(var(--spacing) * 5)',
      '--marker-dot': 'calc(var(--spacing) * 1.5)',
      '--marker-ring': '1px',
    });
    expect(rule(MAP, '.markerShape[data-size="large"]')).toMatchObject({
      '--marker-halo': 'calc(var(--spacing) * 7)',
      '--marker-dot': 'calc(var(--spacing) * 2)',
      '--marker-ring': '2px',
    });
  });

  it('halo em success a 24%; no hover, 36% e o anel em fg', () => {
    expect(rule(MAP, '.halo')['background-color']).toBe(
      'color-mix(in srgb, var(--zen-status-success) 24%, transparent)',
    );
    expect(rule(MAP, '.dot')).toMatchObject({
      'background-color': 'var(--zen-status-success)',
      'box-shadow': '0 0 0 var(--marker-ring) var(--zen-surface)',
    });
    expect(MAP).toMatch(
      /\.marker:hover \.halo,\s*\.markerShape\[data-active\] \.halo\s*\{\s*background-color: color-mix\(in srgb, var\(--zen-status-success\) 36%, transparent\)/,
    );
  });

  it('o halo só pulsa sem redução de movimento', () => {
    const animations = [...MAP.matchAll(/animation:/g)].length;
    const allowed = MAP.match(/@media \(prefers-reduced-motion: no-preference\) \{[^@]*\}/)?.[0];

    expect(animations).toBeGreaterThan(0);
    expect([...(allowed ?? '').matchAll(/animation:/g)].length).toBe(animations);
  });

  it('o tooltip abre a 22 px do centro, ao lado do marcador', () => {
    expect(rule(MAP, '.markerTooltip').translate).toBe(
      'calc(var(--spacing) * 5.5) calc(var(--spacing) * -11)',
    );
    expect(rule(MAP, '.markerTooltip[data-side="start"]').translate).toBe(
      'calc(-100% - var(--spacing) * 5.5) calc(var(--spacing) * -11)',
    );
  });
});

describe('painel online', () => {
  it('cartão com borda, raio de cartão e recuo de 16', () => {
    expect(rule(PANEL, '.panel')).toMatchObject({
      border: '1px solid var(--zen-border)',
      'border-radius': 'var(--ds-radius-card)',
      padding: 'calc(var(--spacing) * 4)',
      'container-type': 'inline-size',
    });
  });

  it('linha de visitante: hover e aberta em interactive-bg, avatar de 28', () => {
    expect(PANEL).toMatch(
      /\.visitorButton:hover,\s*\.visitor\[data-open\]\s*\{\s*background-color: var\(--zen-interactive-bg\)/,
    );
    expect(rule(PANEL, '.visitorButton').gap).toBe('calc(var(--spacing) * 3)');
  });

  it('nada fica cortado: caminho quebra a linha e o resto ganha reticências', () => {
    expect(rule(PANEL, '.path')['overflow-wrap']).toBe('anywhere');
    expect(rule(PANEL, '.meta')).toMatchObject({
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      'white-space': 'nowrap',
    });
  });

  it('linha do tempo: hora em mono fg-subtle; no painel estreito, a hora some', () => {
    expect(rule(PANEL, '.eventTime')).toMatchObject({
      color: 'var(--ds-fg-subtle)',
      'font-family': 'var(--zen-font-family-mono)',
    });
    expect(PANEL).toMatch(/@container \(max-width: 400px\) \{\s*\.eventTime\s*\{\s*display: none/);
  });

  it('visualização é um anel em accent; evento, um ponto cheio', () => {
    expect(rule(PANEL, '.eventDot')).toMatchObject({
      border: '2px solid var(--zen-primary)',
      'border-radius': '50%',
    });
    expect(rule(PANEL, '.eventDot[data-type="event"]')['background-color']).toBe(
      'var(--zen-primary)',
    );
  });
});
