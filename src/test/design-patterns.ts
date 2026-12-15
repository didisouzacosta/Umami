// Teste de padrões (E0.7.1): acha, no código das telas redesenhadas, o que foge do design system.
// Cor solta, medida solta em `style={{}}`, diálogo nativo do navegador e px fora da escala.
// As regras estão em `.claude/redesign/design-system.md`; a varredura, em design-patterns.scan.test.ts.

export type Rule = 'cor-solta' | 'medida-em-style' | 'dialogo-nativo' | 'px-fora-da-escala';

export type Violation = { path: string; line: number; rule: Rule; text: string };

/**
 * Uma ocorrência aceita por enquanto (duas iguais no mesmo arquivo pedem duas entradas).
 * A lista só encolhe: o motivo diz por que ainda está lá.
 */
export type Exception = { path: string; rule: Rule; text: string; reason: string };

/** A escala de espaço do design system, mais o fio (0,5 e 1 px) e a pílula (999 px). */
const PX_SCALE = new Set([0, 0.5, 1, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 999]);

/** Propriedades em que o React não põe `px` num número (a lista do React, só as de CSS comum). */
const UNITLESS = new Set([
  'animationIterationCount',
  'aspectRatio',
  'columnCount',
  'fillOpacity',
  'flex',
  'flexGrow',
  'flexShrink',
  'fontWeight',
  'gridColumn',
  'gridColumnEnd',
  'gridColumnStart',
  'gridRow',
  'gridRowEnd',
  'gridRowStart',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'scale',
  'strokeOpacity',
  'widows',
  'zIndex',
  'zoom',
]);

const HEX = /(?<![&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
const COLOR_FUNCTION = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gi;
const NATIVE_DIALOG = /(?<![\w$.])(?:(?:window|globalThis|self)\.)?(?:confirm|alert|prompt)\s*\(/g;
const CSS_PX = /(?<![\w.-])-?(?:\d*\.\d+|\d+)px\b/g;
const AT_RULE_PRELUDE = /@(?:media|container|supports)[^{;]*/g;
const STYLE_PROP =
  /(?<![\w$])([A-Za-z_$][\w$]*|'[^'\n]*'|"[^"\n]*")\s*:\s*(-?\d*\.?\d+(?=\s*[,}\n])|'[^'\n]*'|"[^"\n]*"|`[^`$]*`)/g;
const LENGTH_IN_STRING = /\d(?:px|r?em)\b/;

/** Troca o texto por espaços, mantendo as quebras de linha (e o número das linhas). */
const blank = (text: string) => text.replace(/[^\n]/g, ' ');

const blankCssComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, blank);

/** Apaga os comentários de TS/TSX sem confundir `//` dentro de texto (uma URL, por exemplo). */
function blankScriptComments(source: string) {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    const next = source[i + 1];
    if (char === '/' && next === '/') {
      const end = source.indexOf('\n', i);
      const stop = end === -1 ? source.length : end;
      out += blank(source.slice(i, stop));
      i = stop;
    } else if (char === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? source.length : end + 2;
      out += blank(source.slice(i, stop));
      i = stop;
    } else if (char === "'" || char === '"' || char === '`') {
      const stop = skipString(source, i);
      out += source.slice(i, stop);
      i = stop;
    } else {
      out += char;
      i += 1;
    }
  }
  return out;
}

/** Fim (exclusivo) do texto que começa em `start`. Aspas simples e duplas param na quebra de linha. */
function skipString(source: string, start: number) {
  const quote = source[start];
  let depth = 0;
  for (let i = start + 1; i < source.length; i += 1) {
    const char = source[i];
    if (char === '\\') i += 1;
    else if (quote !== '`' && char === '\n') return i;
    else if (quote === '`' && char === '$' && source[i + 1] === '{') {
      depth += 1;
      i += 1;
    } else if (quote === '`' && depth > 0 && char === '}') depth -= 1;
    else if (char === quote && depth === 0) return i + 1;
  }
  return source.length;
}

/** Fim (exclusivo) do bloco `{...}` que abre em `start`, pulando os textos lá dentro. */
function skipBlock(source: string, start: number) {
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    const char = source[i];
    if (char === "'" || char === '"' || char === '`') i = skipString(source, i) - 1;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return source.length;
}

const lineAt = (source: string, index: number) => source.slice(0, index).split('\n').length;

function* matches(source: string, pattern: RegExp) {
  for (const match of source.matchAll(pattern)) yield { index: match.index, text: match[0] };
}

function* colors(source: string) {
  yield* matches(source, HEX);
  yield* matches(source, COLOR_FUNCTION);
}

function* offScalePx(css: string) {
  const values = css.replace(AT_RULE_PRELUDE, blank);
  for (const found of matches(values, CSS_PX)) {
    if (!PX_SCALE.has(Math.abs(Number.parseFloat(found.text)))) yield found;
  }
}

function* styleLengths(source: string) {
  for (const style of source.matchAll(/\bstyle=\{\s*\{/g)) {
    const open = style.index + style[0].length - 1;
    const body = source.slice(open, skipBlock(source, open));
    for (const prop of body.matchAll(STYLE_PROP)) {
      const [text, rawKey, value] = prop;
      const key = rawKey.replace(/^['"]|['"]$/g, '');
      const isNumber = /^-?[\d.]/.test(value);
      const loose = isNumber
        ? Number.parseFloat(value) !== 0 && !UNITLESS.has(key)
        : LENGTH_IN_STRING.test(value);
      if (loose) yield { index: open + prop.index, text: text.replace(/\s*:\s*/, ': ') };
    }
  }
}

/** Tudo o que foge do padrão num arquivo, na ordem em que aparece. */
export function checkSource(path: string, source: string): Violation[] {
  const isCss = path.endsWith('.css');
  const code = isCss ? blankCssComments(source) : blankScriptComments(source);
  const found: { rule: Rule; index: number; text: string }[] = [];
  const add = (rule: Rule, items: Iterable<{ index: number; text: string }>) => {
    for (const item of items) found.push({ rule, ...item });
  };

  add('cor-solta', colors(code));
  if (isCss) add('px-fora-da-escala', offScalePx(code));
  else {
    add('medida-em-style', styleLengths(code));
    add('dialogo-nativo', matches(code, NATIVE_DIALOG));
  }

  return found
    .sort((a, b) => a.index - b.index)
    .map(({ rule, text, index }) => ({ path, line: lineAt(source, index), rule, text }));
}

const covers = (exception: Exception, violation: Violation) =>
  exception.path === violation.path &&
  exception.rule === violation.rule &&
  exception.text === violation.text;

/** O que sobra depois das exceções: precisa ser corrigido. Cada exceção vale para uma ocorrência. */
export function applyExceptions(violations: Violation[], exceptions: Exception[]) {
  const pending = [...exceptions];
  return violations.filter(violation => {
    const index = pending.findIndex(exception => covers(exception, violation));
    if (index === -1) return true;
    pending.splice(index, 1);
    return false;
  });
}

/** Exceções que não acham mais nada: precisam sair da lista. */
export const unusedExceptions = (violations: Violation[], exceptions: Exception[]) =>
  exceptions.filter(exception => !violations.some(violation => covers(exception, violation)));
