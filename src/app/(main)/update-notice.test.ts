// Aviso de nova versão (E1.4.4): quando aparece (a regra de antes, só extraída) e a sombra da L5.3.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';
import { shouldShowUpdateNotice } from './update-notice';

const SHOWS = {
  nodeEnv: 'production',
  isAdmin: true,
  updatesDisabled: false,
  privateMode: false,
  pathname: '/websites',
  cloudMode: undefined,
  dismissed: false,
};

describe('shouldShowUpdateNotice', () => {
  it('aparece para admin, em produção, fora da nuvem e das páginas compartilhadas', () => {
    expect(shouldShowUpdateNotice(SHOWS)).toBe(true);
  });

  it.each([
    ['fora de produção', { nodeEnv: 'development' }],
    ['para quem não é admin', { isAdmin: false }],
    ['sem usuário', { isAdmin: undefined }],
    ['com DISABLE_UPDATES', { updatesDisabled: true }],
    ['com PRIVATE_MODE', { privateMode: true }],
    ['numa página compartilhada', { pathname: '/share/abc/websites/1' }],
    ['na nuvem', { cloudMode: '1' }],
    ['depois de dispensado', { dismissed: true }],
  ])('não aparece %s', (_, change) => {
    expect(shouldShowUpdateNotice({ ...SHOWS, ...change })).toBe(false);
  });

  it('cloudMode vazio conta como fora da nuvem, como antes', () => {
    expect(shouldShowUpdateNotice({ ...SHOWS, cloudMode: '' })).toBe(true);
  });
});

describe('visual', () => {
  const CSS = 'src/app/(main)/UpdateNotice.module.css';

  it('só usa tokens e tem a sombra de sobreposição', () => {
    const css = stripCssComments(readSource(CSS));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
    const alert = Object.assign(
      {},
      ...parseCssRules(readSource(CSS))
        .filter(rule => rule.selector === '.alert')
        .map(rule => rule.declarations),
    );
    expect(alert).toMatchObject({ 'box-shadow': 'var(--ds-shadow-overlay)' });
  });

  it('o componente usa a regra e a sombra', () => {
    const source = readSource('src/app/(main)/UpdateNotice.tsx');
    expect(source).toMatch(/shouldShowUpdateNotice\(/);
    expect(source).toMatch(/className=\{styles\.alert\}/);
  });
});
