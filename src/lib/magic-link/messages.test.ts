import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test, vi } from 'vitest';
import { MAGIC_LINK_MESSAGE_KEYS, renderMagicLinkEmail } from './messages';

const URL_WITH_TOKEN = 'https://analytics.exemplo.com/login/magic-link?token=abc&x=<b>';
const messagesDir = join(process.cwd(), 'public', 'intl', 'messages');

function locale(name: string) {
  return JSON.parse(readFileSync(join(messagesDir, `${name}.json`), 'utf8'));
}

describe('renderMagicLinkEmail', () => {
  test('usa os textos do idioma pedido e põe a validade em minutos', async () => {
    const load = vi.fn().mockResolvedValue(locale('pt-BR'));

    const email = await renderMagicLinkEmail('pt-BR', URL_WITH_TOKEN, 15, load);
    const ptBR = locale('pt-BR').magicLink;

    expect(load).toHaveBeenCalledWith('pt-BR');
    expect(email.subject).toBe(ptBR['email-subject']);
    expect(email.text).toContain(ptBR['email-intro'].replace('{minutes}', '15'));
    expect(email.text).toContain(URL_WITH_TOKEN);
  });

  test('escapa o HTML e põe o link no botão e por extenso', async () => {
    const email = await renderMagicLinkEmail('en-US', URL_WITH_TOKEN, 15, async () => null);
    const escaped = 'https://analytics.exemplo.com/login/magic-link?token=abc&amp;x=&lt;b&gt;';

    expect(email.html).toContain(`href="${escaped}"`);
    expect(email.html).not.toContain('<b>');
    expect(email.html.split(escaped)).toHaveLength(3);
  });

  test('cai no inglês com idioma desconhecido, malformado ou que falha ao carregar', async () => {
    const enUS = locale('en-US').magicLink;
    const load = vi.fn().mockResolvedValue(null);

    for (const name of [undefined, '', 'xx-XX', '../../etc/passwd', 'pt-BR/../../x']) {
      const email = await renderMagicLinkEmail(name, URL_WITH_TOKEN, 15, load);
      expect(email.subject).toBe(enUS['email-subject']);
    }

    // O formato inválido nem chega ao carregador.
    expect(load.mock.calls.map(([name]) => name)).toEqual(['xx-XX']);

    const failing = await renderMagicLinkEmail('pt-BR', URL_WITH_TOKEN, 15, async () => {
      throw new Error('asset missing');
    });
    expect(failing.subject).toBe(enUS['email-subject']);
  });

  test('completa com o inglês a chave que faltar no idioma', async () => {
    const partial = { magicLink: { 'email-subject': 'Assunto' } };

    const email = await renderMagicLinkEmail('pt-BR', URL_WITH_TOKEN, 15, async () => partial);

    expect(email.subject).toBe('Assunto');
    expect(email.text).toContain(locale('en-US').magicLink['email-ignore']);
  });

  test('não aceita texto de tradução que não seja string', async () => {
    const broken = { magicLink: { 'email-subject': { nested: true } } };

    const email = await renderMagicLinkEmail('pt-BR', URL_WITH_TOKEN, 15, async () => broken);

    expect(email.subject).toBe(locale('en-US').magicLink['email-subject']);
  });
});

test('todos os idiomas têm os textos do e-mail, com {minutes} na introdução', () => {
  const files = readdirSync(messagesDir).filter(file => file.endsWith('.json'));

  expect(files.length).toBeGreaterThanOrEqual(54);

  for (const file of files) {
    const { magicLink } = locale(file.replace('.json', ''));

    for (const key of MAGIC_LINK_MESSAGE_KEYS) {
      expect(typeof magicLink?.[key], `${file} ${key}`).toBe('string');
      expect(magicLink[key].trim(), `${file} ${key}`).not.toBe('');
      expect(magicLink[key], `${file} ${key}`).not.toMatch(/[\r\n]/);
    }

    expect(magicLink['email-intro'], file).toContain('{minutes}');
  }
});
