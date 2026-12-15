// Textos dos diálogos da zona de perigo (E3.5.2) em todos os idiomas: títulos com "?", as mensagens
// com o nome do site e o rótulo "Digite {confirmation} para confirmar". As palavras RESET e DELETE
// são as mesmas em qualquer idioma, então o rótulo precisa mostrá-las do jeito que chegam.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { labels, messages } from '@/components/messages';

const DIR = join(process.cwd(), 'public/intl/messages');
const SETTINGS = join(process.cwd(), 'src/app/(main)/websites/[websiteId]/settings');
const LOCALES = readdirSync(DIR)
  .filter(file => file.endsWith('.json'))
  .map(file => file.replace('.json', ''));

// Um nome com caracteres que o ICU leria como sintaxe se o nome entrasse na mensagem.
const NAME = "Loja {Exemplo} <b>'s</b> #1";

const translate = (locale: string, key: string, values?: Record<string, string>) => {
  const t = createTranslator({
    locale,
    messages: JSON.parse(readFileSync(join(DIR, `${locale}.json`), 'utf8')),
    onError: error => {
      throw error;
    },
  });
  return t(key as any, values as any);
};

it('as chaves novas estão no messages.ts', () => {
  expect(labels.resetWebsiteQuestion).toBe('label.reset-website-question');
  expect(labels.deleteWebsiteQuestion).toBe('label.delete-website-question');
  expect(labels.typeToConfirm).toBe('label.type-to-confirm');
  expect(messages.resetWebsiteConfirm).toBe('message.reset-website-confirm');
  expect(messages.deleteWebsiteConfirm).toBe('message.delete-website-confirm');
  expect(messages.transferWebsiteToTeam).toBe('message.transfer-website-to-team');
});

it('os formulários continuam pedindo RESET e DELETE, iguais em qualquer idioma', () => {
  const read = (file: string) => readFileSync(join(SETTINGS, file), 'utf8');
  expect(read('WebsiteResetForm.tsx')).toContain("const CONFIRM_VALUE = 'RESET';");
  expect(read('WebsiteDeleteForm.tsx')).toContain("const CONFIRM_VALUE = 'DELETE';");
});

describe.each(LOCALES)('%s', locale => {
  // O grego usa o ponto e vírgula como ponto de interrogação; árabe, persa e urdu usam o ؟.
  it('os títulos terminam em ponto de interrogação', () => {
    for (const key of [labels.resetWebsiteQuestion, labels.deleteWebsiteQuestion]) {
      expect(translate(locale, key).trim()).toMatch(/[?？؟;\u037e]$/);
    }
  });

  it('as três mensagens trazem o nome do site como texto', () => {
    for (const key of [
      messages.resetWebsiteConfirm,
      messages.deleteWebsiteConfirm,
      messages.transferWebsiteToTeam,
    ]) {
      expect(translate(locale, key, { name: NAME })).toContain(NAME);
    }
  });

  it('o rótulo do campo mostra a palavra exata', () => {
    for (const confirmation of ['RESET', 'DELETE']) {
      expect(translate(locale, labels.typeToConfirm, { confirmation })).toContain(confirmation);
    }
  });

  it('as descrições de Redefinir e Excluir têm texto', () => {
    expect(translate(locale, messages.resetWebsiteWarning).trim()).not.toBe('');
    expect(translate(locale, messages.deleteWebsiteWarning).trim()).not.toBe('');
  });
});

it('nenhum idioma ficou com as descrições antigas do inglês', () => {
  const OLD = [
    'All statistics for this website will be deleted, but your settings will remain intact.',
    'All website data will be deleted.',
  ];
  for (const locale of LOCALES) {
    expect(OLD, locale).not.toContain(translate(locale, messages.resetWebsiteWarning));
    expect(OLD, locale).not.toContain(translate(locale, messages.deleteWebsiteWarning));
  }
});

it('pt-BR com os textos do quadro', () => {
  expect(translate('pt-BR', labels.resetWebsiteQuestion)).toBe('Redefinir os dados?');
  expect(translate('pt-BR', labels.deleteWebsiteQuestion)).toBe('Excluir o site?');
  expect(translate('pt-BR', messages.resetWebsiteConfirm, { name: 'Loja Exemplo' })).toBe(
    'Todas as estatísticas de Loja Exemplo serão apagadas. Isso não pode ser desfeito.',
  );
  expect(translate('pt-BR', messages.deleteWebsiteConfirm, { name: 'Loja Exemplo' })).toBe(
    'Loja Exemplo e todos os dados dele serão apagados. Isso não pode ser desfeito.',
  );
  expect(translate('pt-BR', messages.transferWebsiteToTeam, { name: 'Loja Exemplo' })).toBe(
    'Escolha a equipe que vai receber Loja Exemplo, com todos os dados.',
  );
  expect(translate('pt-BR', labels.typeToConfirm, { confirmation: 'RESET' })).toBe(
    'Digite RESET para confirmar',
  );
});

it('en-US com os mesmos textos', () => {
  expect(translate('en-US', labels.resetWebsiteQuestion)).toBe('Reset the data?');
  expect(translate('en-US', labels.deleteWebsiteQuestion)).toBe('Delete the website?');
  expect(translate('en-US', labels.typeToConfirm, { confirmation: 'DELETE' })).toBe(
    'Type DELETE to confirm',
  );
  expect(translate('en-US', messages.resetWebsiteWarning)).toBe(
    'All statistics are deleted. The tracking code stays the same.',
  );
  expect(translate('en-US', messages.deleteWebsiteWarning)).toBe(
    'The website and all of its data are deleted.',
  );
});
