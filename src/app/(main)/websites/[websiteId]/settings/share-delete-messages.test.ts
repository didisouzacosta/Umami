// Exclusão do link do site (E3.4.2): "Excluir o link?" e a mensagem com o nome do link (antes era o
// slug), em todos os idiomas. O nome entra como texto, como na zona de perigo (E3.5.2).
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
const NAME = "Relatório {cliente} <b>'s</b> #1";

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
  expect(labels.deleteShareQuestion).toBe('label.delete-share-question');
  expect(messages.deleteShareConfirm).toBe('message.delete-share-confirm');
});

it('são 54 idiomas', () => {
  expect(LOCALES).toHaveLength(54);
});

it('a exclusão usa o título novo e o nome do link', () => {
  const code = readFileSync(join(SETTINGS, 'SharesTable.tsx'), 'utf8');
  expect(code).toContain('t(labels.deleteShareQuestion)');
  expect(code).toContain('t(messages.deleteShareConfirm, { name })');
  expect(code).not.toContain('messages.confirmRemove');
});

describe.each(LOCALES)('%s', locale => {
  it('o título termina em ponto de interrogação', () => {
    expect(translate(locale, labels.deleteShareQuestion).trim()).toMatch(/[?？؟;;]$/);
  });

  it('a mensagem traz o nome do link como texto', () => {
    expect(translate(locale, messages.deleteShareConfirm, { name: NAME })).toContain(NAME);
  });
});

it('pt-BR com os textos do quadro', () => {
  expect(translate('pt-BR', labels.deleteShareQuestion)).toBe('Excluir o link?');
  expect(translate('pt-BR', messages.deleteShareConfirm, { name: 'Relatório do cliente' })).toBe(
    'Quem usa o link Relatório do cliente perde o acesso na hora. Isso não pode ser desfeito.',
  );
});

it('en-US com os mesmos textos', () => {
  expect(translate('en-US', labels.deleteShareQuestion)).toBe('Delete the link?');
  expect(translate('en-US', messages.deleteShareConfirm, { name: 'Client report' })).toBe(
    "Anyone using the link Client report loses access right away. This can't be undone.",
  );
});
