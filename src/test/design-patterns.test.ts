// As regras do teste de padrões (E0.7.1), conferidas sobre trechos de exemplo.
import { describe, expect, test } from 'vitest';
import { applyExceptions, checkSource, type Exception, unusedExceptions } from './design-patterns';

const rules = (path: string, source: string) =>
  checkSource(path, source).map(({ rule, text }) => `${rule} ${text}`);

describe('cor solta', () => {
  test('falha com hex no CSS e no TSX', () => {
    expect(rules('a.css', '.a { color: #fff; border-color: #4c3ed6aa; }')).toEqual([
      'cor-solta #fff',
      'cor-solta #4c3ed6aa',
    ]);
    expect(rules('a.tsx', `const c = '#123456';`)).toEqual(['cor-solta #123456']);
  });

  test('falha com rgb(), hsl() e as outras funções de cor', () => {
    expect(
      rules(
        'a.css',
        '.a { color: rgb(0 0 0); background: rgba(0, 0, 0, 0.5); fill: hsl(1 2% 3%); stroke: oklch(0.5 0.1 200); }',
      ),
    ).toEqual(['cor-solta rgb(', 'cor-solta rgba(', 'cor-solta hsl(', 'cor-solta oklch(']);
  });

  test('passa com tokens e com o que só parece hex', () => {
    expect(rules('a.css', '.a { color: var(--zen-text); }')).toEqual([]);
    expect(rules('a.tsx', `<a href="#topo">ir</a>; const id = '#12';`)).toEqual([]);
  });

  test('ignora comentários', () => {
    expect(rules('a.css', '/* antes era #fff */ .a { color: var(--x); }')).toEqual([]);
    expect(rules('a.tsx', '// antes era rgb(0 0 0)\nconst a = 1; /* #000 */')).toEqual([]);
  });

  test('não confunde URL dentro de texto com comentário', () => {
    expect(rules('a.tsx', `const u = 'https://x.y'; const c = '#000';`)).toEqual([
      'cor-solta #000',
    ]);
  });
});

describe('medida solta em style', () => {
  test('falha com número ou medida literal', () => {
    expect(rules('a.tsx', '<div style={{ width: 12, height: 8.5 }} />')).toEqual([
      'medida-em-style width: 12',
      'medida-em-style height: 8.5',
    ]);
    expect(rules('a.tsx', `<div style={{ marginTop: '12px', padding: "1rem 2px" }} />`)).toEqual([
      "medida-em-style marginTop: '12px'",
      'medida-em-style padding: "1rem 2px"',
    ]);
  });

  test('pega o style quebrado em várias linhas, com a linha certa', () => {
    const [found] = checkSource('a.tsx', 'const a = 1;\n<div\n  style={{\n    gap: 16,\n  }}\n/>');
    expect(found).toMatchObject({ rule: 'medida-em-style', line: 4, text: 'gap: 16' });
  });

  test('passa com zero, valores calculados e propriedades sem medida', () => {
    expect(
      rules(
        'a.tsx',
        [
          '<div style={{ marginBottom: 0 }} />',
          '<div style={{ width }} />',
          '<div style={{ width: 2 * gap, height: 0.5 * size }} />',
          '<div style={{ ...style, gridTemplateColumns: tracks.join(" ") }} />',
          "<div style={{ display: 'contents', flex: 1, opacity: 0.5, zIndex: 2 }} />",
          `<div style={{ height: \`calc(var(--spacing) * \${height / 4})\` }} />`,
          `<div style={{ '--turn': \`\${turn}s\` } as CSSProperties} />`,
          `<div style={{ backgroundColor: \`var(--ds-chart-\${index + 1})\` }} />`,
        ].join('\n'),
      ),
    ).toEqual([]);
  });

  test('props de componente fora de style não entram', () => {
    expect(rules('a.tsx', '<PieChart height="240px" /> <Col width="256px" />')).toEqual([]);
  });
});

describe('diálogo nativo', () => {
  test('falha com confirm, alert e prompt do navegador', () => {
    expect(
      rules('a.tsx', 'if (window.confirm("x")) alert("y"); globalThis.prompt("z"); confirm ("w");'),
    ).toEqual([
      'dialogo-nativo window.confirm(',
      'dialogo-nativo alert(',
      'dialogo-nativo globalThis.prompt(',
      'dialogo-nativo confirm (',
    ]);
  });

  test('passa com funções próprias de nome parecido', () => {
    expect(
      rules('a.tsx', 'onConfirm(); modal.confirm(); showAlert(); const alertas = 1; // alert(1)'),
    ).toEqual([]);
  });

  test('não olha CSS', () => {
    expect(rules('a.css', '.alert { color: var(--x); }')).toEqual([]);
  });
});

describe('px fora da escala (CSS)', () => {
  test('falha com px fora de 2/4/8/12/16/24/32/40/48/64', () => {
    expect(rules('a.css', '.a { padding: 10px 3px; margin: -6px; top: 1.5px; }')).toEqual([
      'px-fora-da-escala 10px',
      'px-fora-da-escala 3px',
      'px-fora-da-escala -6px',
      'px-fora-da-escala 1.5px',
    ]);
  });

  test('passa com a escala, 0, 0,5, 1, 999 e negativos da escala', () => {
    expect(
      rules(
        'a.css',
        '.a { padding: 0px 2px 4px 8px; gap: 12px 16px; margin: 24px 32px 40px 48px; width: 64px; border: 0.5px solid; outline: 1px solid; border-radius: 999px; inset: -4px; }',
      ),
    ).toEqual([]);
  });

  test('pontos de quebra de media e container queries são livres', () => {
    expect(
      rules(
        'a.css',
        '@media (min-width: 768px) { .a { gap: 8px; } }\n@container (width < 560px) {}\n@media (max-width: 1023px) and (min-width: 415px) {}\n@container card (max-width: 311px) { .b { gap: 10px; } }',
      ),
    ).toEqual(['px-fora-da-escala 10px']);
  });

  test('não confunde número de seletor ou nome com medida', () => {
    expect(rules('a.css', '.h3px, .grid-12 { gap: 4px; }')).toEqual([]);
  });

  test('não olha TSX', () => {
    expect(rules('a.tsx', `const a = '10px';`)).toEqual([]);
  });

  test('informa o arquivo e a linha', () => {
    expect(checkSource('x/a.css', '.a {\n  gap: 4px;\n  padding: 6px;\n}')).toEqual([
      { path: 'x/a.css', line: 3, rule: 'px-fora-da-escala', text: '6px' },
    ]);
  });
});

describe('exceções', () => {
  const found = checkSource('src/app/a.css', '.a {\n  box-shadow: 0 0 0 3px var(--x);\n}');
  const exception: Exception = {
    path: 'src/app/a.css',
    rule: 'px-fora-da-escala',
    text: '3px',
    reason: 'anel de foco',
  };

  test('uma exceção tira a ocorrência da lista', () => {
    expect(applyExceptions(found, [exception])).toEqual([]);
  });

  test('o que não está na lista continua falhando', () => {
    expect(applyExceptions(found, [])).toEqual(found);
    expect(applyExceptions(found, [{ ...exception, path: 'src/app/b.css' }])).toEqual(found);
  });

  test('a exceção vale só para uma ocorrência: um igual novo no mesmo arquivo falha', () => {
    const twice = checkSource('src/app/a.css', '.a { top: 3px; }\n.b { left: 3px; }');
    expect(applyExceptions(twice, [exception])).toEqual([twice[1]]);
  });

  test('uma exceção que não acha mais nada precisa sair da lista', () => {
    expect(unusedExceptions(found, [exception])).toEqual([]);
    expect(unusedExceptions([], [exception])).toEqual([exception]);
  });
});
