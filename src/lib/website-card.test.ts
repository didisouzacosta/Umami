import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { messages } from '@/components/messages';
import { getWebsiteCreatedText, getWebsiteVisitorsText } from './website-card';

// Cartão de site (E3.1.2, UMR-191): os textos de baixo do cartão, conforme a L7.1.
const load = (locale: string) =>
  createTranslator({
    locale,
    messages: JSON.parse(
      readFileSync(join(process.cwd(), 'public/intl/messages', `${locale}.json`), 'utf8'),
    ),
  });

const pt = load('pt-BR');
const en = load('en-US');

describe('visitantes em 7 dias', () => {
  it('as chaves novas existem', () => {
    expect(messages.websiteVisitors7Days).toBe('message.website-visitors-7-days');
    expect(messages.websiteCreated).toBe('message.website-created');
  });

  it('nenhum, um e vários, no plural do idioma', () => {
    expect(getWebsiteVisitorsText(pt, 0)).toBe('Nenhum visitante em 7 dias');
    expect(getWebsiteVisitorsText(pt, 1)).toBe('1 visitante em 7 dias');
    expect(getWebsiteVisitorsText(pt, 2)).toBe('2 visitantes em 7 dias');

    expect(getWebsiteVisitorsText(en, 0)).toBe('No visitors in 7 days');
    expect(getWebsiteVisitorsText(en, 1)).toBe('1 visitor in 7 days');
    expect(getWebsiteVisitorsText(en, 2)).toBe('2 visitors in 7 days');
  });

  it('o milhar sai no formato do idioma', () => {
    expect(getWebsiteVisitorsText(pt, 2418)).toBe('2.418 visitantes em 7 dias');
    expect(getWebsiteVisitorsText(en, 2418)).toBe('2,418 visitors in 7 days');
  });

  // Como o total da tabela: o site que não veio na resposta dos gráficos conta zero.
  it('sem dados do gráfico vale nenhum visitante', () => {
    expect(getWebsiteVisitorsText(pt, undefined)).toBe('Nenhum visitante em 7 dias');
    expect(getWebsiteVisitorsText(pt, null)).toBe('Nenhum visitante em 7 dias');
    expect(getWebsiteVisitorsText(en, undefined)).toBe('No visitors in 7 days');
  });
});

describe('criado há', () => {
  // A distância é a mesma do `DateDistance` de hoje (date-fns, com o sufixo do idioma).
  it('a frase envolve a distância do DateDistance', () => {
    expect(getWebsiteCreatedText(pt, 'há 3 meses')).toBe('Criado há 3 meses');
    expect(getWebsiteCreatedText(en, '3 months ago')).toBe('Created 3 months ago');
  });
});

describe('nos 54 idiomas', () => {
  const dir = join(process.cwd(), 'public/intl/messages');
  const locales = readdirSync(dir)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));

  it('são 54 idiomas', () => {
    expect(locales).toHaveLength(54);
  });

  // Cada idioma tem as chaves e o plural formata sem erro, com o número (nos algarismos do idioma).
  it.each(locales)('%s tem as duas chaves e formata 0, 1, 2 e 2418', locale => {
    const t = load(locale);
    const data = JSON.parse(readFileSync(join(dir, `${locale}.json`), 'utf8'));

    expect(data.message['website-visitors-7-days']).toMatch(/^\{count, plural, =0 \{/);
    expect(data.message['website-created']).toContain('{distance}');

    for (const count of [0, 1, 2, 2418]) {
      const text = getWebsiteVisitorsText(t, count);
      expect(text).not.toContain('message.');
      if (count > 0) expect(text).toMatch(/\p{Nd}/u);
    }

    expect(getWebsiteCreatedText(t, 'X')).toContain('X');
  });
});
