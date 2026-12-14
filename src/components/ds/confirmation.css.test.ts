// Confirmação (E0.5.4), conferida contra os blocos "Confirmação" e "Excluindo" da L3.2.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CONFIRMATION = 'src/components/ds/Confirmation.module.css';
const MODAL = 'src/components/ds/Modal.module.css';
const MAIN = 'src/app/(main)';
const SITE = `${MAIN}/websites/[websiteId]`;

const load = (path: string) => {
  const rules = parseCssRules(readSource(path));
  return (selector: string) =>
    Object.assign(
      {},
      ...rules.filter(rule => rule.selector === selector).map(rule => rule.declarations),
    );
};
const confirmation = load(CONFIRMATION);
const modal = load(MODAL);

const screens = readdirSync(join(process.cwd(), 'src'), { recursive: true, encoding: 'utf8' })
  .filter(file => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
  .map(file => ({ file, source: readFileSync(join(process.cwd(), 'src', file), 'utf8') }));

describe('visual', () => {
  it('só usa tokens: nenhuma cor solta', () => {
    const css = stripCssComments(readSource(CONFIRMATION));
    expect(css).not.toBe('');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  });

  it('destrutiva: ícone num quadrado de 40 em error-bg, a 16 do título', () => {
    expect(confirmation('.icon')).toMatchObject({
      width: 'calc(var(--spacing) * 10)',
      height: 'calc(var(--spacing) * 10)',
      'margin-block-end': 'calc(var(--spacing) * 4)',
      'background-color': 'var(--zen-status-error-bg)',
      color: 'var(--zen-status-error)',
    });
  });

  it('descrição body-s em fg-muted, que quebra em vez de ser cortada', () => {
    expect(confirmation('.message')).toMatchObject({
      color: 'var(--zen-fg-muted)',
      'font-size': 'var(--ds-text-body-s)',
      'line-height': 'var(--ds-text-body-s--line-height)',
      'overflow-wrap': 'anywhere',
    });
  });

  it('sem linha de cabeçalho: 24 de recuo, 28 no painel inferior, e 8 até a descrição', () => {
    expect(modal('.panel[data-confirmation] .header')).toMatchObject({
      'min-height': '0',
      padding: 'var(--modal-inset) var(--modal-inset) calc(var(--spacing) * 2)',
    });
    expect(
      modal('.panel[data-confirmation][data-shape="sheet"] .header')['padding-block-start'],
    ).toBe('calc(var(--spacing) * 7)');
  });

  it('enviando: a barra fica entre o corpo e o rodapé, de ponta a ponta', () => {
    expect(confirmation('.sending')).toMatchObject({ position: 'absolute', 'inset-inline': '0' });
  });
});

describe('nas telas', () => {
  it('nenhum AlertDialog do zen', () => {
    for (const { file, source } of screens) {
      expect(source, file).not.toContain('AlertDialog');
    }
  });

  it('toda confirmação mostra o erro, trava enquanto envia e cancela', () => {
    const forms = screens
      .filter(({ file }) => file.startsWith('app/(main)/') || file.startsWith('components/input/'))
      .flatMap(({ file, source }) =>
        source
          .split('<ConfirmationForm')
          .slice(1)
          .map(rest => ({ file, tag: rest.slice(0, rest.indexOf('/>\n')) })),
      );
    // As 9 exclusões em linha, membro, sair da equipe, sessões, as 4 de digitar, usuário, link de
    // compartilhamento na tabela e meta ou funil.
    expect(forms).toHaveLength(19);
    for (const { file, tag } of forms) {
      for (const prop of ['error=', 'isLoading=', 'onConfirm=', 'onClose=', 'buttonLabel=']) {
        expect(tag, file).toContain(prop);
      }
    }
  });

  it('as palavras digitadas continuam DELETE e RESET', () => {
    const typed = {
      [`${MAIN}/teams/[teamId]/TeamDeleteForm.tsx`]: 'DELETE',
      [`${SITE}/settings/WebsiteDeleteForm.tsx`]: 'DELETE',
      [`${SITE}/settings/WebsiteResetForm.tsx`]: 'RESET',
      [`${MAIN}/admin/users/[userId]/UserTwoFactorSettings.tsx`]: 'RESET',
    };
    for (const [file, word] of Object.entries(typed)) {
      const source = readSource(file);
      expect(source, file).toContain(`const CONFIRM_VALUE = '${word}';`);
      expect(source, file).toContain('confirmationValue={CONFIRM_VALUE}');
    }
  });

  it('"Excluir" em vermelho nos menus do Admin, das metas e dos funis', () => {
    for (const file of [
      `${MAIN}/admin/users/UsersTable.tsx`,
      `${MAIN}/admin/teams/AdminTeamsTable.tsx`,
      `${MAIN}/admin/websites/AdminWebsitesTable.tsx`,
      'src/components/input/SavedDefinitionEditButton.tsx',
    ]) {
      const [tag] = readSource(file).match(/<MenuItem\s+id="delete"[^>]*(?:=>[^>]*)*>/) ?? [];
      expect(tag, file).toContain('data-variant="danger"');
    }
  });

  it('nas tabelas do Admin, Esc e clique fora fecham', () => {
    for (const [file, setter] of [
      [`${MAIN}/admin/users/UsersTable.tsx`, 'setDeleteUser'],
      [`${MAIN}/admin/teams/AdminTeamsTable.tsx`, 'setDeleteTeam'],
      [`${MAIN}/admin/websites/AdminWebsitesTable.tsx`, 'setDeleteWebsite'],
    ]) {
      expect(readSource(file), file).toContain(`onOpenChange={open => !open && ${setter}(null)}`);
    }
  });
});
