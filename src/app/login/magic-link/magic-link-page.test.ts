// Página do link mágico na moldura da L6 (E2.1.3, UMR-167): estados da L6.2 e o fim do visual antigo.
import { describe, expect, it } from 'vitest';
import { readSource } from '@/test/css-rules';

const PAGE = 'src/app/login/magic-link/MagicLinkPage.tsx';
const source = readSource(PAGE);

describe('estados da L6.2', () => {
  it('confirmar: ícone de entrar, "Entrar no Umami" e a descrição de sempre', () => {
    expect(source).toMatch(/icon=\{<LogIn/);
    expect(source).toContain('magicLinkMessages.signInTitle');
    expect(source).toContain('magicLinkMessages.signInDescription');
  });

  it('erro: mensagem genérica no Alert do DS, anunciada, sem o erro do Form', () => {
    expect(source).toMatch(/<Alert[^>]*variant="error"[^>]*role="alert"/s);
    expect(source).toContain('messages.error');
    expect(source).not.toMatch(/<Form[^>]*\berror=/s);
  });

  it('link inválido: ícone de atenção, foco no título e "Pedir novo link"', () => {
    expect(source).toMatch(/<AuthHeader[^>]*focusOnMount[^>]*icon=\{<AlertTriangle/s);
    expect(source).toContain('magicLinkMessages.invalidTitle');
    expect(source).toContain('magicLinkMessages.requestNewLink');
  });

  it('o botão "Entrar" é o único do formulário: sem o recuo extra do FormButtons', () => {
    expect(source).toContain('data-test="button-submit"');
    expect(source).not.toContain('FormButtons');
  });
});

describe('função igual', () => {
  it('o token sai da URL no primeiro efeito e só é gasto no envio', () => {
    expect(source).toContain('takeTokenFromUrl(window)');
    expect(source).toContain('mutateAsync({ token: state.token })');
    expect(source).toContain('completeSignIn(');
    expect(source).toContain('consumeReturnUrl');
    expect(source).toContain('storage: sessionStorage');
  });
});

describe('visual antigo', () => {
  it('sai o LoginHeader e a largura fixa de 300 px', () => {
    expect(readSource('src/app/login/LoginHeader.tsx')).toBe('');
    expect(source).not.toContain('LoginHeader');
    expect(source).not.toContain('LOGIN_CONTENT_WIDTH');
  });

  it('a comparação visual não aponta mais para o layout antigo', () => {
    expect(readSource('scripts/visual-compare.mjs')).not.toContain('umi-4-magic-link');
    expect(readSource('design/umi-4-magic-link/README.md')).toBe('');
  });
});
