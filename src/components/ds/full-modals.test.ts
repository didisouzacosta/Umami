// Modais de tela cheia e de 2FA sobre o `ds/Modal` (E0.5.6), conferidos contra a L3.2. Lê o código
// das telas: o projeto não tem teste de interface.
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const SITE = 'src/app/(main)/websites/[websiteId]';
const FULL = [
  `${SITE}/sessions/SessionModal.tsx`,
  `${SITE}/sessions/SessionProfileModal.tsx`,
  `${SITE}/replays/ReplayModal.tsx`,
  `${SITE}/ExpandedViewModal.tsx`,
  `${SITE}/(reports)/funnels/FunnelExpandedView.tsx`,
  `${SITE}/(reports)/goals/GoalExpandedView.tsx`,
  `${SITE}/(reports)/heatmaps/Heatmap.tsx`,
  'src/app/(main)/boards/[boardId]/BoardEditColumn.tsx',
];
const SETUP = 'src/components/modals/TwoFactorSetupModal.tsx';
const SUCCESS = 'src/components/modals/TwoFactorSuccessModal.tsx';
const DISABLE = 'src/components/modals/TwoFactorDisableModal.tsx';

/** A tag de abertura do `Modal`, sem quebras de linha. Os `=>` não fecham a tag. */
const modalTag = (path: string) =>
  readSource(path)
    .match(/<Modal\b(?:=>|[^>])*>/)?.[0]
    .replace(/\s+/g, ' ') ?? '';

const zenImports = (path: string) =>
  [...readSource(path).matchAll(/import \{([^}]*)\} from '@umami\/react-zen'/g)].flatMap(
    ([, names]) => names.split(',').map(name => name.trim()),
  );

describe('moldura', () => {
  it('todos usam o Modal do design system, e nenhum o do zen', () => {
    for (const path of [...FULL, SETUP, SUCCESS, DISABLE]) {
      expect(readSource(path), path).toContain("from '@/components/ds/Modal'");
      expect(readSource(path), path).not.toContain('ControlledDialog');
      for (const name of ['Modal', 'Dialog', 'type ModalProps']) {
        expect(zenImports(path), path).not.toContain(name);
      }
    }
  });

  it('os de tela cheia usam o tamanho full, e todos têm título', () => {
    for (const path of FULL) {
      expect(modalTag(path), path).toContain('size="full"');
      expect(modalTag(path), path).toMatch(/\btitle=\{/);
    }
  });

  it('um × só: o conteúdo não tem o dele', () => {
    for (const path of [
      `${SITE}/sessions/SessionProfile.tsx`,
      `${SITE}/(reports)/funnels/FunnelExpandedView.tsx`,
      `${SITE}/(reports)/goals/GoalExpandedView.tsx`,
    ]) {
      expect(readSource(path), path).not.toMatch(/<X \/>/);
    }
    expect(readSource(`${SITE}/WebsiteExpandedView.tsx`)).not.toContain('onClose');
    expect(readSource('src/components/metrics/MetricsExpandedTable.tsx')).not.toContain('onClose');
    // O player também abre dentro da lista da sessão, e lá o × dele fecha só o player.
    expect(readSource(`${SITE}/replays/ReplayModal.tsx`)).not.toContain('onClose');
  });
});

describe('pela URL', () => {
  it('fechar ou trocar de replay não rola a página', () => {
    const player = `${SITE}/replays/[replayId]/ReplayPlayback.tsx`;
    for (const path of [...FULL.slice(0, 4), player]) {
      for (const [call] of readSource(path).matchAll(/router\.(?:push|replace)\(.*\);/g)) {
        expect(call, path).toContain('{ scroll: false }');
      }
    }
  });

  it('a sessão só abre quando o compartilhamento libera a seção', () => {
    const source = readSource(`${SITE}/sessions/SessionModal.tsx`);
    expect(source).toContain('canViewSharedSession(shareParameters)');
    expect(modalTag(`${SITE}/sessions/SessionModal.tsx`)).toContain(
      'isOpen={!!session && canViewSession}',
    );
  });
});

describe('2FA', () => {
  it('configurar M, códigos de backup M e desativar P', () => {
    expect(modalTag(SETUP)).toContain('size="M"');
    expect(modalTag(SUCCESS)).toContain('size="M"');
    expect(modalTag(DISABLE)).toContain('size="P"');
  });

  // E1.3.1: L5.3 (exigido) e L11.1 (opcional).
  it('no celular, configurar ocupa a tela, como na L11.1', () => {
    expect(modalTag(SETUP)).toContain('fillPhone');
  });

  it('o exigido tem o título no centro, sem linha de cabeçalho, como na L5.3', () => {
    expect(modalTag(SETUP)).toContain('isCentered={required}');
  });

  it('o conteúdo fica no centro, na ordem do processo: QR, segredo, divisória e código', () => {
    const setup = readSource(SETUP);
    const order = ['qrCodeDataUrl &&', 'groupSecret(manualKey)', 'styles.divider', '<OtpInput'].map(
      text => setup.indexOf(text),
    );
    expect(
      order.every(index => index > -1),
      order.join(),
    ).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));

    const rules = parseCssRules(readSource('src/components/modals/TwoFactorSetupModal.module.css'));
    const rule = (selector: string) => rules.find(item => item.selector === selector)?.declarations;
    expect(rule('.content')).toMatchObject({ 'text-align': 'center' });
    expect(rule('.step')).toMatchObject({ 'align-items': 'center' });
    // QR de 160.
    expect(rule('.qrCode')).toMatchObject({ width: 'calc(var(--spacing) * 40)' });
    expect(rule('.divider')).toMatchObject({
      'align-self': 'stretch',
      'border-top': '1px solid var(--zen-border)',
    });
    // O número do passo num círculo em accent suave.
    expect(rule('.stepNumber')).toMatchObject({
      'border-radius': '50%',
      'background-color': 'var(--ds-accent-subtle)',
      color: 'var(--ds-accent-text)',
    });
    expect(rule('.manualKey')).toMatchObject({
      'background-color': 'var(--zen-interactive-bg)',
      'font-family': 'var(--zen-font-family-mono)',
    });
  });

  it('o número do passo continua dizendo "Etapa" ao leitor de tela', () => {
    const setup = readSource(SETUP).replace(/\s+/g, ' ');
    expect(setup).toContain('role="img" aria-label={label}');
    expect(setup).toContain('label={t(labels.twoFactorStep1)}');
    expect(setup).toContain('label={t(labels.twoFactorStep2)}');
  });

  it('no exigido, só Confirmar, na largura toda; no opcional, Cancelar e Confirmar', () => {
    const setup = readSource(SETUP).replace(/\s+/g, ' ');
    expect(setup).toContain('{!required && (');
    expect(setup).toMatch(
      /<LoadingButton (?:=>|[^>])*className=\{required \? styles\.wide : undefined\}/,
    );
    const rules = parseCssRules(readSource('src/components/modals/TwoFactorSetupModal.module.css'));
    expect(rules.find(item => item.selector === '.wide')?.declarations).toMatchObject({
      flex: '1 1 0',
    });
  });

  // E1.3.2: os códigos de reserva como na L11.1.
  describe('códigos de reserva (L11.1)', () => {
    const CSS = 'src/components/modals/TwoFactorSuccessModal.module.css';
    const rules = () => parseCssRules(readSource(CSS));
    const all = (selector: string) => rules().filter(item => item.selector === selector);

    it('no celular, ocupa a tela', () => {
      expect(modalTag(SUCCESS)).toContain('fillPhone');
    });

    it('a caixa de marcar é a do design system, e Fechar só depois de marcar', () => {
      const success = readSource(SUCCESS).replace(/\s+/g, ' ');
      expect(zenImports(SUCCESS)).toContain('Checkbox');
      expect(success).toContain('<Checkbox isSelected={saved} onChange={setSaved}>');
      expect(success).not.toContain('type="checkbox"');
      expect(success).toContain('isDisabled={!saved}');
    });

    it('o título dos códigos, a frase e os códigos, sem a frase de ativado (o título já diz)', () => {
      const success = readSource(SUCCESS);
      expect(success).not.toContain('twoFactorEnabledDescription');
      const order = [
        'twoFactorSaveBackupCodes',
        'twoFactorBackupDescription',
        'styles.codes',
        'twoFactorDownloadCodes',
        '<Checkbox',
      ].map(text => success.indexOf(text));
      expect(
        order.every(index => index > -1),
        order.join(),
      ).toBe(true);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    });

    it('os códigos em mono, sobre o fundo de controle: uma coluna no celular, duas a partir de 768', () => {
      const [base, wide] = all('.codes');
      expect(base.declarations).toMatchObject({
        'grid-template-columns': '1fr',
        'background-color': 'var(--zen-interactive-bg)',
        padding: 'calc(var(--spacing) * 4)',
      });
      // A frase de apoio é body-s, como as do configurar.
      expect(all('.description')[0]?.declarations).toMatchObject({
        'font-size': 'var(--ds-text-body-s)',
      });
      expect(wide?.declarations).toMatchObject({ 'grid-template-columns': '1fr 1fr' });
      expect(all('.code')[0]?.declarations).toMatchObject({
        'font-family': 'var(--zen-font-family-mono)',
      });
      expect(readSource(CSS).replace(/\s+/g, ' ')).toContain('@media (min-width: 768px)');
    });

    it('Baixar códigos na largura toda no celular', () => {
      expect(readSource(SUCCESS)).toContain('className={styles.download}');
      const [base, wide] = all('.download');
      expect(base.declarations).toMatchObject({ width: '100%' });
      expect(wide?.declarations).toMatchObject({ width: 'auto' });
    });
  });

  it('o exigido e os códigos de backup são obrigatórios: sem × e sem saída', () => {
    expect(modalTag(SETUP)).toContain('isRequired={required}');
    expect(modalTag(SUCCESS)).toMatch(/ isRequired(?: |>)/);
    expect(modalTag(SUCCESS)).not.toContain('onOpenChange');
  });

  // O status do 2FA é buscado de novo quando a pessoa volta à aba, e já vem ligado: sem isto, os
  // códigos sumiriam enquanto ela os guarda em outro lugar.
  // Segura desde o envio: o status pode chegar antes da resposta que traz os códigos.
  it('os códigos de backup ficam na tela até a pessoa fechar, mesmo com o 2FA já ligado', () => {
    const app = readSource('src/app/(main)/App.tsx').replace(/\s+/g, ' ');
    expect(app).toContain('{(needsTwoFactorSetup || isTwoFactorHeld) && (');
    expect(app).toContain('onHoldChange={setIsTwoFactorHeld}');
    expect(app).toContain('onClose={() => setIsTwoFactorHeld(false)}');

    const setup = readSource(SETUP);
    expect(setup).toMatch(/onHoldChange\?\.\(true\);\s+try \{\s+const data: any = await confirm\(/);
    expect(setup).toMatch(/catch \(err: any\) \{\s+onHoldChange\?\.\(false\);/);
  });

  it('enviando, não fecha', () => {
    expect(modalTag(SETUP)).toContain('isSending={isConfirming}');
    expect(modalTag(DISABLE)).toContain('isSending={isPending}');
  });

  it('o erro aparece no alerta do design system', () => {
    expect(readSource(SETUP)).toContain('<Alert variant="error"');
    expect(zenImports(SETUP)).not.toContain('Alert');
  });

  it('só tokens, e no celular o QR code fica em cima da chave', () => {
    for (const name of ['TwoFactorSetupModal', 'TwoFactorSuccessModal']) {
      const css = stripCssComments(readSource(`src/components/modals/${name}.module.css`));
      expect(css, name).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
      expect(css, name).not.toMatch(/\b\d+(?:\.\d+)?(?:px|rem|vw)\b(?! solid|\))/);
    }
    const rules = parseCssRules(readSource('src/components/modals/TwoFactorSetupModal.module.css'));
    expect(rules.find(rule => rule.selector === '.manualKey')?.declarations).toMatchObject({
      'overflow-wrap': 'anywhere',
    });
  });
});
