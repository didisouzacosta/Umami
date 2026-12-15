// Cartão "Mapas de calor" (E3.3.1, UMR-195): a lógica do `WebsiteReplaySettings`, sem renderizar.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { labels, messages } from '@/components/messages';
import {
  formatSampleRate,
  fromSamplePercent,
  getHeatmapSettings,
  getNextRecorderConfig,
  getRecorderCode,
  HEATMAP_SAMPLE_RATE,
  toggleHeatmap,
  toSamplePercent,
} from './heatmap-settings';

const ID = '00000000-0000-0000-0000-000000000000';
const ORIGIN = 'https://analytics.exemplo.com.br';

// Um site com replay já gravado: nada disso pode se perder ao mexer no mapa de calor.
const REPLAY = {
  replayEnabled: true,
  sampleRate: 0.5,
  maskLevel: 'strict' as const,
  maxDuration: 600000,
  blockSelector: '.privado',
};

describe('getHeatmapSettings', () => {
  it('um site sem configuração dá a chave desligada e 0,15 de amostragem', () => {
    for (const value of [null, undefined, {}, 'x', []]) {
      expect(getHeatmapSettings(value)).toEqual({ enabled: false, sampleRate: 0.15 });
    }
  });

  it('lê a chave e a amostragem gravadas, sem misturar com as do replay', () => {
    expect(
      getHeatmapSettings({ ...REPLAY, heatmapEnabled: true, heatmapSampleRate: 0.35 }),
    ).toEqual({ enabled: true, sampleRate: 0.35 });
    expect(getHeatmapSettings(REPLAY)).toEqual({ enabled: false, sampleRate: 0.15 });
  });

  it('o padrão é o mesmo de hoje: 0,15', () => {
    expect(HEATMAP_SAMPLE_RATE.default).toBe(0.15);
  });
});

describe('amostragem em porcentagem', () => {
  it('o slider vai de 5% a 100%, de 5 em 5', () => {
    expect(HEATMAP_SAMPLE_RATE).toMatchObject({ min: 5, max: 100, step: 5 });
  });

  it('0,15 vira "15%" e 1 vira "100%"', () => {
    expect(formatSampleRate(0.15)).toBe('15%');
    expect(formatSampleRate(1)).toBe('100%');
    expect(formatSampleRate(0.15, 'pt-BR')).toBe('15%');
    expect(formatSampleRate(0.05, 'en-US')).toBe('5%');
  });

  it('a ida e a volta entre o slider e a fração não perde precisão', () => {
    for (const [rate, percent] of [
      [0.05, 5],
      [0.15, 15],
      [0.35, 35],
      [1, 100],
    ]) {
      expect(toSamplePercent(rate)).toBe(percent);
      expect(fromSamplePercent(percent)).toBe(rate);
      expect(fromSamplePercent(toSamplePercent(rate))).toBe(rate);
    }
  });

  it('a fração vinda de conta com erro de ponto flutuante ainda dá o inteiro', () => {
    expect(toSamplePercent(0.05 * 3)).toBe(15);
    expect(formatSampleRate(0.05 * 7)).toBe('35%');
  });

  it('o slider devolve um número ou uma lista: vale o primeiro', () => {
    expect(fromSamplePercent([20])).toBe(0.2);
  });
});

describe('getNextRecorderConfig', () => {
  it('ligar preserva os campos de replay já gravados', () => {
    expect(getNextRecorderConfig(REPLAY, { enabled: true, sampleRate: 0.15 })).toEqual({
      ...REPLAY,
      heatmapEnabled: true,
      heatmapSampleRate: 0.15,
    });
  });

  it('desligar preserva os campos de replay e manda a chave em false', () => {
    const stored = { ...REPLAY, heatmapEnabled: true, heatmapSampleRate: 0.35 };
    expect(getNextRecorderConfig(stored, { enabled: false, sampleRate: 0.35 })).toEqual({
      ...REPLAY,
      heatmapEnabled: false,
      heatmapSampleRate: 0.35,
    });
  });

  it('salvar a amostragem muda só a fração do mapa de calor', () => {
    const stored = { ...REPLAY, heatmapEnabled: true, heatmapSampleRate: 0.15 };
    expect(getNextRecorderConfig(stored, { enabled: true, sampleRate: 0.6 })).toEqual({
      ...REPLAY,
      heatmapEnabled: true,
      heatmapSampleRate: 0.6,
    });
  });

  it('o replay desligado continua desligado (não vira true nem some)', () => {
    expect(getNextRecorderConfig({}, { enabled: true, sampleRate: 0.15 }).replayEnabled).toBe(
      false,
    );
  });

  it('sem replay gravado, manda os mesmos padrões de hoje', () => {
    expect(getNextRecorderConfig(null, { enabled: true, sampleRate: 0.15 })).toEqual({
      replayEnabled: false,
      heatmapEnabled: true,
      sampleRate: 0.15,
      heatmapSampleRate: 0.15,
      maskLevel: 'moderate',
      maxDuration: 300000,
      blockSelector: '',
    });
  });

  it('ignora o que não é configuração do gravador', () => {
    expect(
      getNextRecorderConfig({ ...REPLAY, outro: 'x' }, { enabled: true, sampleRate: 0.15 }),
    ).not.toHaveProperty('outro');
  });
});

describe('toggleHeatmap', () => {
  it('muda a chave na hora e grava a próxima config', async () => {
    const setEnabled = vi.fn();
    const save = vi.fn().mockResolvedValue({});

    await expect(
      toggleHeatmap({
        value: true,
        previous: false,
        setEnabled,
        save,
        stored: REPLAY,
        sampleRate: 0.15,
      }),
    ).resolves.toBe(true);
    expect(setEnabled.mock.calls).toEqual([[true]]);
    expect(save).toHaveBeenCalledWith({ ...REPLAY, heatmapEnabled: true, heatmapSampleRate: 0.15 });
  });

  it('se a gravação falhar, a chave volta ao valor anterior', async () => {
    const setEnabled = vi.fn();
    const save = vi.fn().mockRejectedValue(new Error('500'));

    await expect(
      toggleHeatmap({
        value: true,
        previous: false,
        setEnabled,
        save,
        stored: {},
        sampleRate: 0.15,
      }),
    ).resolves.toBe(false);
    expect(setEnabled.mock.calls).toEqual([[true], [false]]);
  });

  it('desligar com a API derrubada religa a chave', async () => {
    const setEnabled = vi.fn();
    const save = vi.fn().mockRejectedValue(new Error('offline'));

    await toggleHeatmap({
      value: false,
      previous: true,
      setEnabled,
      save,
      stored: { heatmapEnabled: true },
      sampleRate: 0.15,
    });
    expect(setEnabled.mock.calls).toEqual([[false], [true]]);
  });
});

describe('getRecorderCode', () => {
  const code = (src: string) => `<script defer src="${src}" data-website-id="${ID}"></script>`;

  it('usa o recorder.js no endereço da janela, como hoje', () => {
    expect(getRecorderCode({ websiteId: ID, origin: ORIGIN })).toBe(code(`${ORIGIN}/recorder.js`));
  });

  it('põe o BASE_PATH entre o host e o gravador', () => {
    expect(getRecorderCode({ websiteId: ID, origin: ORIGIN, basePath: '/analytics' })).toBe(
      code(`${ORIGIN}/analytics/recorder.js`),
    );
  });

  it('no cloudMode, usa o cloudUrl e ignora o host e o BASE_PATH', () => {
    expect(
      getRecorderCode({
        websiteId: ID,
        origin: ORIGIN,
        basePath: '/analytics',
        cloudMode: true,
        cloudUrl: 'https://cloud.umami.is',
      }),
    ).toBe(code('https://cloud.umami.is/recorder.js'));
  });

  it('sem host nenhum, o caminho fica relativo', () => {
    expect(getRecorderCode({ websiteId: ID, basePath: '/a' })).toBe(code('/a/recorder.js'));
  });
});

describe('textos (i18n)', () => {
  const dir = join(process.cwd(), 'public/intl/messages');
  const locales = readdirSync(dir).map(file => file.replace('.json', ''));
  // Como o app formata (next-intl): `<head>` sem escape vira tag e a tela mostra a chave.
  const load = (locale: string) =>
    createTranslator({
      locale,
      messages: JSON.parse(readFileSync(join(dir, `${locale}.json`), 'utf8')),
      onError: error => {
        throw error;
      },
    });
  const pt = load('pt-BR');
  const en = load('en-US');

  it('as chaves do cartão existem', () => {
    expect(labels.heatmapDescription).toBe('label.heatmap-description');
    expect(labels.recorderCode).toBe('label.recorder-code');
    expect(messages.recorderCode).toBe('message.recorder-code');
  });

  it('a descrição, o título e a instrução seguem o layout em pt-BR e en-US', () => {
    expect(pt(labels.heatmapDescription)).toBe(
      'Veja onde os visitantes clicam e até onde rolam as páginas.',
    );
    expect(pt(labels.recorderCode)).toBe('Código dos mapas de calor');
    expect(pt(messages.recorderCode)).toBe(
      'Cole no <head> do site, junto com o código de rastreamento.',
    );
    expect(en(labels.heatmapDescription)).toBe(
      'See where visitors click and how far they scroll your pages.',
    );
    expect(en(labels.recorderCode)).toBe('Heatmap code');
    expect(en(messages.recorderCode)).toBe(
      "Paste it in your site's <head>, next to the tracking code.",
    );
  });

  it('são 54 idiomas, e em todos a instrução sai formatada com o <head>', () => {
    expect(locales).toHaveLength(54);
    for (const locale of locales) {
      const t = load(locale);
      expect(t(labels.recorderCode), locale).toBeTruthy();
      expect(t(messages.recorderCode), locale).toContain('<head>');
    }
  });

  it('fora do inglês, o título e a instrução estão traduzidos', () => {
    for (const locale of locales.filter(item => !item.startsWith('en'))) {
      const t = load(locale);
      expect(t(messages.recorderCode), locale).not.toBe(en(messages.recorderCode));
      expect(t(labels.recorderCode), locale).not.toBe(en(labels.recorderCode));
    }
  });
});
