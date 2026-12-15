// Estado de erro (E1.4.1), conferido contra a L5.3 "Erro numa página".
import { describe, expect, it } from 'vitest';
import { messages } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const STATE = 'src/components/common/ErrorState.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(STATE))
      .filter(item => item.selector === selector)
      .map(item => item.declarations),
  );
const S = (n: number) => `calc(var(--spacing) * ${n})`;

it('só usa tokens: nenhuma cor solta', () => {
  const css = stripCssComments(readSource(STATE));
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('estado de erro', () => {
  it('centrado no espaço, com 16 entre o ícone, o texto e o botão', () => {
    expect(rule('.state')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'center',
      'justify-content': 'center',
      gap: S(4),
      'text-align': 'center',
    });
  });

  it('numa página: ocupa a altura da janela abaixo da barra, para ficar no centro', () => {
    expect(rule('.page')).toMatchObject({
      'min-height': 'calc(100dvh - var(--ds-layout-topbar))',
    });
  });

  it('no lugar do app inteiro (ErrorBoundary): ocupa a janela toda', () => {
    expect(rule('.screen')).toMatchObject({ 'min-height': '100dvh' });
  });

  it('ícone de alerta num quadrado de 48 com o fundo e a cor do erro', () => {
    expect(rule('.icon')).toMatchObject({
      width: S(12),
      height: S(12),
      'border-radius': 'var(--ds-radius-modal)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--zen-status-error-bg)',
      color: 'var(--zen-status-error)',
    });
  });

  it('título em heading M, com o código 4 abaixo', () => {
    expect(rule('.text')).toMatchObject({ display: 'grid', gap: 'var(--spacing)' });
    expect(rule('.title')).toMatchObject({
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-m)',
      'font-weight': 'var(--ds-text-heading-m--font-weight)',
      'line-height': 'var(--ds-text-heading-m--line-height)',
    });
  });

  it('código em mono, legenda em fg-subtle', () => {
    expect(rule('.code')).toMatchObject({
      color: 'var(--ds-fg-subtle)',
      'font-family': 'var(--font-mono)',
      'font-size': 'var(--ds-text-caption)',
      'line-height': 'var(--ds-text-caption--line-height)',
    });
  });
});

it('i18n: o código do erro tem chave própria', () => {
  expect(messages.errorCode).toBe('message.error-code');
});
