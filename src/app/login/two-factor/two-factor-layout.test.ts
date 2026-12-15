// Tela do 2FA no visual da L6.3 (E2.2.2, UMR-188): código, reserva, verificando, erro e bloqueado,
// conforme design/l6-autenticacao/. Lê o código e o CSS: o projeto não tem teste de interface novo.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const PAGE = 'src/app/login/two-factor/LoginTwoFactorPage.tsx';
const CSS = 'src/app/login/two-factor/LoginTwoFactorPage.module.css';
const MESSAGES = 'src/components/messages.ts';
const ICONS = 'src/components/icons.ts';
const STUB = 'cloudflare/stubs/lucide-react.js';
const LOCALES = 'public/intl/messages';

const source = readSource(PAGE);
const css = stripCssComments(readSource(CSS));
const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(css)
      .filter(r => r.selector === selector)
      .map(r => r.declarations),
  );
const locale = (name: string) => JSON.parse(readSource(`${LOCALES}/${name}.json`));

describe('moldura', () => {
  it('blocos da moldura de autenticação, sem o Column e o Text do visual antigo', () => {
    expect(source).toContain('<AuthStack>');
    expect(source).toContain('<AuthActions>');
    expect(source).not.toMatch(/\bColumn\b|<Text\b|<Form\b|FormButtons|FormSubmitButton/);
    expect(source).not.toContain('style={{');
  });

  it('cabeçalho com o escudo; a descrição só no código do aplicativo', () => {
    expect(source).toMatch(/<AuthHeader[\s\S]*?icon=\{<ShieldCheck \/>\}/);
    expect(source).toContain('title={t(labels.twoFactorLogin)}');
    expect(source).toMatch(
      /description=\{\s*state\.mode === 'code' \? t\(messages\.twoFactorLoginDescription\) : undefined\s*\}/,
    );
  });

  it('o ícone ShieldCheck existe no lucide e no stub do Worker', () => {
    expect(readSource(ICONS)).toMatch(/\bShieldCheck,/);
    expect(readSource(STUB)).toMatch(/\bShieldCheck\b/);
  });
});

describe('código do aplicativo', () => {
  it('rótulo centralizado em cinza, ligado às seis caixas', () => {
    expect(source).toMatch(/<p id=\{labelId\} className=\{styles\.codeLabel\}>/);
    expect(source).toContain('role="group" aria-labelledby={labelId}');
    expect(rule('.codeLabel')).toMatchObject({
      margin: '0',
      'text-align': 'center',
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
    });
  });

  it('rótulo, caixas e erro com 8 px entre eles; caixas no centro', () => {
    expect(rule('.code')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      'align-items': 'center',
      gap: 'calc(var(--spacing) * 2)',
    });
  });

  // A moldura põe os campos do celular em 44 px; as caixas do código ficam com 52, como no quadro.
  it('as caixas continuam com 52 px no celular', () => {
    expect(rule('.code [role="group"] :global([data-slot="input-group"])')).toMatchObject({
      height: 'calc(var(--spacing) * 13)',
    });
  });

  it('as caixas: erro, verificando, bloqueio e foco inicial', () => {
    expect(source).toMatch(/<OtpInput[\s\S]*?invalid=\{!!state\.error\}/);
    expect(source).toMatch(/<OtpInput[\s\S]*?readOnly=\{state\.verifying\}/);
    expect(source).toMatch(/<OtpInput[\s\S]*?disabled=\{locked\}/);
    expect(source).toMatch(/<OtpInput[\s\S]*?autoFocus/);
    expect(source).toMatch(/<OtpInput[\s\S]*?onComplete=/);
  });

  it('o erro aparece abaixo, anunciado, em vermelho e centralizado', () => {
    expect(source).toMatch(/<p role="alert" className=\{styles\.error\}>/);
    expect(rule('.error')).toMatchObject({
      margin: '0',
      'text-align': 'center',
      color: 'var(--zen-status-error)',
      'font-size': 'var(--ds-text-caption)',
    });
  });
});

describe('código de reserva', () => {
  it('campo com rótulo à esquerda e foco ao abrir', () => {
    expect(source).toMatch(/<TextField[\s\S]*?label=\{t\(labels\.twoFactorBackupCode\)\}/);
    expect(source).toMatch(/<TextField[\s\S]*?autoFocus/);
    expect(source).toMatch(/<TextField[\s\S]*?aria-invalid=\{!!state\.error \|\| undefined\}/);
    expect(rule('.backup')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 2)',
    });
  });

  it('volta ao código pelo texto novo', () => {
    expect(source).toContain('t(labels.twoFactorUseApp)');
    expect(source).toContain('t(labels.twoFactorUseBackup)');
  });
});

describe('botões e bloqueio', () => {
  it('Verificar com spinner enquanto verifica', () => {
    expect(source).toMatch(
      /<LoadingButton[\s\S]*?type="submit"[\s\S]*?variant="primary"[\s\S]*?isLoading=\{state\.verifying\}/,
    );
    expect(source).toContain('{t(labels.twoFactorVerify)}');
    expect(source).toMatch(/<Button variant="quiet"/);
  });

  it('bloqueio: só o Alert de aviso, com a hora, sem cor solta', () => {
    expect(source).toMatch(/<Alert\s+variant="warning"[\s\S]*?t\(messages\.twoFactorLockedMessage/);
    // Anunciado: o bloqueio desabilita as caixas e o foco some.
    expect(source).toMatch(/<Alert\s+variant="warning"\s+role="alert"/);
    expect(source).toContain('formatLockTime(');
    expect(source).not.toContain('toLocaleTimeString');
    expect(source).not.toContain('--zen-status-error');
  });
});

it('só tokens: nenhuma cor ou medida solta', () => {
  expect(css).not.toBe('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  expect(css).not.toMatch(/\b\d+(?:\.\d+)?(?:px|rem|vw)\b/);
});

describe('textos', () => {
  it('a chave nova "Usar código do aplicativo" está no messages.ts e nos 54 idiomas', () => {
    expect(readSource(MESSAGES)).toContain("twoFactorUseApp: 'label.two-factor-use-app',");
    const files = readdirSync(join(process.cwd(), LOCALES)).filter(name => name.endsWith('.json'));
    expect(files).toHaveLength(54);
    for (const name of files) {
      const { label } = JSON.parse(readSource(`${LOCALES}/${name}`));
      expect(label['two-factor-use-app'], name).toBeTruthy();
    }
    expect(locale('en-US').label['two-factor-use-app']).toBe('Use authenticator app code');
    expect(locale('pt-BR').label['two-factor-use-app']).toBe('Usar código do aplicativo');
  });

  it('os textos do 2FA em pt-BR, como no layout', () => {
    const { label, message } = locale('pt-BR');
    expect(label['two-factor-verify']).toBe('Verificar');
    expect(label['two-factor-use-backup']).toBe('Usar código de reserva');
    expect(label['two-factor-backup-code']).toBe('Código de reserva');
    expect(message['two-factor-locked-message']).toBe(
      'Muitas tentativas. Tente de novo às {time}.',
    );
    expect(message['two-factor-error-invalid-backup-code']).toBe('Código de reserva inválido.');
  });
});
