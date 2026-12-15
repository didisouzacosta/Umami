// Textos novos dos cartões "Dados do site" e "Código de rastreamento" (E3.2.2) em todos os idiomas.
// O `<head>` da descrição é texto: sem as aspas simples do ICU, o next-intl o lê como tag e mostra a
// chave no lugar da frase.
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

it('as chaves novas estão no messages.ts', () => {
  expect(labels.websiteDetails).toBe('label.website-details');
  expect(messages.trackingCodeHead).toBe('message.tracking-code-head');
});

describe.each(LOCALES)('%s', locale => {
  it('"Dados do site" tem texto', () => {
    expect(translate(locale, labels.websiteDetails).trim()).not.toBe('');
  });

  it('a descrição do código mostra o <head> como texto', () => {
    expect(translate(locale, messages.trackingCodeHead)).toContain('<head>');
  });
});

it('pt-BR e en-US com os textos do quadro', () => {
  expect(translate('pt-BR', labels.websiteDetails)).toBe('Dados do site');
  expect(translate('pt-BR', messages.trackingCodeHead)).toBe(
    'Cole este código no <head> das páginas do site para começar a receber visitas.',
  );
  expect(translate('en-US', labels.websiteDetails)).toBe('Website details');
});
