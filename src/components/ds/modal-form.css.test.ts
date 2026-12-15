// Formulários em modal (E0.5.5), conferidos contra a L3.2, "Modal dinâmico".
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCssRules, readSource, stripCssComments } from '@/test/css-rules';

const CSS = 'src/components/ds/ModalForm.module.css';

const rule = (selector: string) =>
  Object.assign(
    {},
    ...parseCssRules(readSource(CSS))
      .filter(item => item.selector === selector || item.selector.split(', ').includes(selector))
      .map(item => item.declarations),
  );

describe('campos', () => {
  it('só usa tokens: nenhuma cor solta', () => {
    const css = stripCssComments(readSource(CSS));
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i);
  });

  it('16 entre os campos e entre o alerta e o primeiro campo', () => {
    expect(rule('.fields')).toMatchObject({
      display: 'flex',
      'flex-direction': 'column',
      gap: 'calc(var(--spacing) * 4)',
      'min-width': '0',
      border: '0',
    });
    // O `Form` do zen põe 12 entre as partes: faltam 4.
    expect(rule('.fields:not(:first-child)')['margin-block-start']).toBe('var(--spacing)');
  });

  it('enviando: rótulo em fg-muted', () => {
    expect(rule('.fields:disabled [data-slot="label"]').color).toBe('var(--zen-fg-muted)');
  });

  it('enviando: checkbox e switch apagados, como os desabilitados', () => {
    // O zen só apaga os que recebem `data-disabled`, e o `fieldset` não o repassa ao `span`.
    for (const slot of ['checkbox', 'switch']) {
      expect(rule(`.fields:disabled [data-slot="${slot}"]`).opacity, slot).toBe('0.5');
      expect(rule(`.fields:disabled [data-slot="${slot}"] ~ label`).opacity, slot).toBe('0.5');
    }
  });
});

describe('formulários trocados', () => {
  const root = join(process.cwd(), 'src');
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' });
  const read = (name: string) => {
    const file = files.find(item => basename(item) === `${name}.tsx`);
    expect(file, name).toBeTruthy();
    return readFileSync(join(root, file as string), 'utf8');
  };
  const zenImports = (source: string) =>
    source.match(/import \{([^}]*)\} from '@umami\/react-zen'/)?.[1].split(/[\s,]+/) ?? [];

  it.each([
    'UserAddForm',
    'ApiKeyAddForm',
    'TeamAddForm',
    'TeamJoinForm',
    'TeamMemberAddForm',
    'TeamMemberEditForm',
    'BoardEditForm',
    'BoardCloneForm',
    'BoardShareCreateForm',
    'LinkEditForm',
    'PixelEditForm',
    'WebsiteAddForm',
    'WebsiteTransferForm',
    'ShareEditForm',
    'SimpleShareEditForm',
    'FunnelEditForm',
    'GoalEditForm',
    'AnnotationEditForm',
    'CohortEditForm',
    'SegmentEditForm',
  ])('%s usa o ModalForm, sem rodapé próprio', name => {
    const source = read(name);
    expect(source).toContain('<ModalForm');
    for (const part of ['Form', 'FormButtons', 'FormSubmitButton']) {
      expect(zenImports(source), part).not.toContain(part);
    }
  });

  it.each([
    'UserAddButton',
    'ApiKeyAddButton',
    'TeamsAddButton',
    'TeamsJoinButton',
    'TeamsMemberAddButton',
  ])('%s abre o modal novo', name => {
    const source = read(name);
    expect(source).toContain('<DialogButton');
    for (const part of ['Modal', 'Dialog', 'DialogTrigger']) {
      expect(zenImports(source), part).not.toContain(part);
    }
  });
});
