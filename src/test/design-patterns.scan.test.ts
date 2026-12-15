// Teste de padrões (E0.7.1): varre o design system e as telas redesenhadas.
// As regras estão em design-patterns.ts e em `.claude/redesign/design-system.md`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { applyExceptions, checkSource, type Exception, unusedExceptions } from './design-patterns';

/** O design system: componentes, galeria e os CSS do tema (fora `theme.css`, onde os tokens nascem). */
const DESIGN_SYSTEM = [
  'src/components/ds',
  'src/app/galeria',
  'src/app/controls.css',
  'src/app/feedback.css',
  'src/app/menus.css',
  'src/app/modals.css',
];

/** Pastas de telas redesenhadas. Só cresce: cada tela que ganha o visual novo entra aqui. */
const REDESIGNED_SCREENS: string[] = ['src/components/shell', 'src/app/login'];

/** Ocorrências aceitas por enquanto. Só encolhe: nenhuma entrada nova sem o dono aprovar. */
const EXCEPTIONS: Exception[] = [
  {
    path: 'src/app/controls.css',
    rule: 'px-fora-da-escala',
    text: '3px',
    reason: 'halo de foco dos campos, como no quadro da L1; trocar mudaria o visual (UMR-7)',
  },
];

const SOURCE = /\.(?:css|tsx?)$/;
const TEST = /\.test\.tsx?$/;

function listFiles(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .sort()
    .flatMap(name => listFiles(join(path, name)));
}

const files = [...DESIGN_SYSTEM, ...REDESIGNED_SCREENS]
  .flatMap(listFiles)
  .filter(path => SOURCE.test(path) && !TEST.test(path));

const violations = files.flatMap(path => checkSource(path, readFileSync(path, 'utf8')));
const report = (items: { path: string; rule: string; text: string; line?: number }[]) =>
  items.map(({ path, line, rule, text }) => `${path}${line ? `:${line}` : ''} ${rule} ${text}`);

describe('padrões do design system', () => {
  test('varre os arquivos do design system', () => {
    expect(files).toContain('src/components/ds/Modal.tsx');
    expect(files).toContain('src/app/controls.css');
    expect(files).toContain('src/app/galeria/Galeria.tsx');
    expect(files.some(path => TEST.test(path))).toBe(false);
  });

  test('nenhuma cor solta, medida em style, diálogo nativo ou px fora da escala', () => {
    expect(report(applyExceptions(violations, EXCEPTIONS))).toEqual([]);
  });

  test('a lista de exceções só encolhe: toda exceção ainda acha o que justifica', () => {
    expect(report(unusedExceptions(violations, EXCEPTIONS))).toEqual([]);
  });
});
