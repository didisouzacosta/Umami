// Textos novos do cartão "Compartilhar" e da linha de link (E3.4.1) em todos os idiomas.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { labels, messages } from '@/components/messages';

const DIR = join(process.cwd(), 'public/intl/messages');
const LOCALES = readdirSync(DIR)
  .filter(file => file.endsWith('.json'))
  .map(file => file.replace('.json', ''));

const translate = (locale: string, key: string) => {
  const t = createTranslator({
    locale,
    messages: JSON.parse(readFileSync(join(DIR, `${locale}.json`), 'utf8')),
    onError: error => {
      throw error;
    },
  });
  return t(key as any);
};

const KEYS = () => [
  labels.openLink,
  labels.copyLink,
  messages.shareDescription,
  messages.noSharesYet,
];

it('as chaves novas estão no messages.ts', () => {
  expect(labels.openLink).toBe('label.open-link');
  expect(labels.copyLink).toBe('label.copy-link');
  expect(messages.shareDescription).toBe('message.share-description');
  expect(messages.noSharesYet).toBe('message.no-shares-yet');
});

it('são 54 idiomas', () => {
  expect(LOCALES).toHaveLength(54);
});

describe.each(LOCALES)('%s', locale => {
  it('os textos novos existem e não ficam vazios', () => {
    for (const key of KEYS()) {
      expect(key, locale).toBeTruthy();
      expect(translate(locale, key).trim(), `${locale} ${key}`).not.toBe('');
    }
  });

  it('a descrição cita o Cloudflare Access', () => {
    expect(translate(locale, messages.shareDescription)).toContain('Cloudflare Access');
  });
});

it('pt-BR e en-US com os textos do quadro', () => {
  expect(translate('pt-BR', messages.shareDescription)).toBe(
    'Quem tem o link e passa pelo Cloudflare Access vê as estatísticas, sem precisar de conta no Umami.',
  );
  expect(translate('pt-BR', messages.noSharesYet)).toBe('Nenhum link criado ainda.');
  expect(translate('pt-BR', labels.openLink)).toBe('Abrir link');
  expect(translate('pt-BR', labels.copyLink)).toBe('Copiar link');
  expect(translate('en-US', labels.openLink)).toBe('Open link');
  expect(translate('en-US', labels.copyLink)).toBe('Copy link');
  expect(translate('en-US', messages.noSharesYet)).toBe('No links created yet.');
});
