// Painel de autenticação (E2.1.1, UMR-115), conferido contra o quadro l6-painel e o README da L6.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { messages } from '@/components/messages';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const PANEL = 'src/components/ds/AuthPanel.module.css';
const COMPONENT = 'src/components/ds/AuthPanel.tsx';
const THEME = 'src/app/theme.css';

const css = stripCssComments(readSource(PANEL));
const rules = parseCssRules(css);
const rule = (selector: string) =>
  Object.assign({}, ...rules.filter(r => r.selector === selector).map(r => r.declarations));
const source = readSource(COMPONENT);

it('só usa tokens: nenhuma cor solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
});

describe('moldura', () => {
  it('raio 24 é um token, como diz a escala de raios', () => {
    const theme = stripCssComments(readSource(THEME));
    expect(theme).toMatch(/--ds-radius-panel:\s*1\.5rem;/);
  });

  it('fundo accent-subtle, raio 24 contínuo, recuo 40 e o desenho cortado na borda', () => {
    expect(rule('.panel')).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      padding: 'calc(var(--spacing) * 10)',
      'border-radius': 'var(--ds-radius-panel)',
      'corner-shape': 'var(--ds-corner-shape)',
      'background-color': 'var(--ds-accent-subtle)',
    });
  });

  it('marca: logo e "umami" em heading-l, na cor do texto, ocupando 32 px', () => {
    expect(rule('.brand')).toMatchObject({
      'padding-block-end': 'var(--spacing)',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-heading-l)',
      'line-height': 'var(--ds-text-heading-l--line-height)',
      'font-weight': 'var(--ds-text-heading-l--font-weight)',
    });
  });

  it('frase em display, a 40 px da marca, por cima do desenho e sem passar da borda', () => {
    expect(rule('.phrase')).toMatchObject({
      position: 'relative',
      'margin-top': 'calc(var(--spacing) * 10)',
      'overflow-wrap': 'break-word',
      color: 'var(--zen-fg)',
      'font-size': 'var(--ds-text-display)',
      'line-height': 'var(--ds-text-display--line-height)',
      'font-weight': 'var(--ds-text-display--font-weight)',
      'letter-spacing': 'var(--ds-text-display--letter-spacing)',
    });
  });
});

describe('desenho', () => {
  it('ondas e bolinhas em accent; medidas proporcionais à largura do painel (cqw)', () => {
    // O contêiner é o desenho, do tamanho do painel: o cqw não desconta o recuo.
    expect(rule('.drawing')).toMatchObject({
      position: 'absolute',
      inset: '0',
      'container-type': 'inline-size',
    });
    expect(rule('.disc')['background-color']).toBe('var(--zen-primary)');
    expect(rule('.dot')['background-color']).toBe('var(--zen-primary)');
    expect(rule('.wave').width).toContain('cqw');
    expect(rule('.dot').width).toContain('cqw');
  });

  it('presas à base, no centro', () => {
    expect(rule('.wave')).toMatchObject({ position: 'absolute' });
    expect(rule('.wave')['inset-inline-start']).toContain('50%');
    expect(rule('.wave').bottom).toMatch(/^calc\(/);
  });

  it('ondas: 5 s para cada lado, ease-in-out, com o atraso de cada uma', () => {
    expect(rule('.wave').animation).toBe(
      'auth-panel-breathe 5s ease-in-out var(--delay) infinite alternate',
    );
  });

  it('bolinhas: volta inteira em velocidade constante', () => {
    expect(rule('.orbit').animation).toBe('auth-panel-orbit var(--turn) linear infinite');
  });

  it('as animações só mexem em transform, e a volta termina onde começa', () => {
    const frames = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)];
    expect(frames.map(([, name]) => name).sort()).toEqual([
      'auth-panel-breathe',
      'auth-panel-orbit',
    ]);
    for (const [, , body] of frames) {
      const properties = [...body.matchAll(/([\w-]+)\s*:/g)].map(([, name]) => name);
      expect(properties.every(name => name === 'transform')).toBe(true);
    }
    const orbit = frames.find(([, name]) => name === 'auth-panel-orbit')?.[2];
    expect(orbit).toMatch(/to\s*\{\s*transform:\s*rotate\(1turn\);/);
  });

  it('para com prefers-reduced-motion: reduce', () => {
    const media = css.match(
      /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{([\s\S]*?\})\s*\}/,
    );
    expect(media).not.toBeNull();
    const [inner] = parseCssRules(media?.[1] ?? '');
    expect(inner.selector.split(', ').sort()).toEqual(['.orbit', '.wave']);
    expect(inner.declarations.animation).toBe('none');
  });
});

describe('componente', () => {
  it('o desenho é decorativo para o leitor de tela', () => {
    expect(source).toMatch(/className=\{styles\.drawing\}\s+aria-hidden="true"/);
  });

  it('anima só com CSS: nenhum efeito, timer ou quadro de animação', () => {
    expect(source).not.toMatch(/useEffect|setInterval|setTimeout|requestAnimationFrame/);
  });

  it('a frase vem do i18n, em duas linhas, nos 54 idiomas', () => {
    expect(source).toContain('messages.authPanelUnderstand');
    expect(source).toContain('messages.authPanelRespect');
    const keys = [messages.authPanelUnderstand, messages.authPanelRespect];
    expect(keys).toEqual(['message.auth-panel-understand', 'message.auth-panel-respect']);

    const dir = join(process.cwd(), 'public/intl/messages');
    const files = readdirSync(dir).filter(file => file.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const file of files) {
      const json = JSON.parse(readFileSync(join(dir, file), 'utf8'));
      for (const key of keys) {
        const value = json.message?.[key.replace('message.', '')];
        expect(value, `${file} ${key}`).toBeTruthy();
      }
    }
    const pt = JSON.parse(readFileSync(join(dir, 'pt-BR.json'), 'utf8'));
    expect(pt.message['auth-panel-understand']).toBe('Entenda suas visitas.');
    expect(pt.message['auth-panel-respect']).toBe('Respeite quem visita.');
  });
});
