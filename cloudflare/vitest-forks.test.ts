import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  checkForksPool,
  escapeGlob,
  FORKS_POOL_FILES,
  FORKS_POOL_GLOBS,
  findEnvMutations,
  formatForksPoolReport,
  TEST_GLOBS,
} from './vitest-forks.mjs';

// Montado em partes para que este arquivo não acuse a si mesmo na varredura do repositório.
const ENV = ['process', 'env'].join('.');

const ROOT = path.resolve(__dirname, '..');

function repoTestFiles() {
  // Sem a opção `exclude` em lista, que só existe a partir do Node 22.14 (o CI usa o Node 22).
  return globSync(TEST_GLOBS, { cwd: ROOT })
    .filter(file => !file.split(path.sep).includes('node_modules'))
    .sort()
    .map(file => ({ path: file, source: readFileSync(`${ROOT}/${file}`, 'utf8') }));
}

describe('findEnvMutations', () => {
  it('acusa atribuição com ponto, colchete, ao objeto inteiro e com operador composto', () => {
    expect(findEnvMutations(`${ENV}.CLOUD_MODE = '1';`)).toEqual([1]);
    expect(findEnvMutations(`${ENV}['CLOUD_MODE']='1';`)).toEqual([1]);
    expect(findEnvMutations(`${ENV} = { ...saved };`)).toEqual([1]);
    expect(findEnvMutations(`${ENV}.TZ ||= 'UTC';`)).toEqual([1]);
  });

  it('aceita o ??=, que só preenche um padrão que falta', () => {
    expect(findEnvMutations(`${ENV}.APP_SECRET ??= 'test-app-secret';`)).toEqual([]);
  });

  it('acusa delete e Object.assign', () => {
    expect(findEnvMutations(`delete ${ENV}.CLOUD_MODE;`)).toEqual([1]);
    expect(findEnvMutations(`delete ${ENV}['CLOUD_MODE'];`)).toEqual([1]);
    expect(findEnvMutations(`Object.assign(${ENV}, { A: '1' });`)).toEqual([1]);
  });

  it('não acusa leitura, comparação nem vi.stubEnv', () => {
    const source = [
      `const mode = ${ENV}.CLOUD_MODE;`,
      `if (${ENV}.CLOUD_MODE === '1') {}`,
      `if (${ENV}.CLOUD_MODE == '1' || ${ENV}.A !== 'x') {}`,
      `const env = { ...${ENV} };`,
      `vi.stubEnv('CLOUD_MODE', '1');`,
      `vi.stubEnv('CLOUD_MODE', undefined);`,
    ].join('\n');
    expect(findEnvMutations(source)).toEqual([]);
  });

  it('devolve o número de cada linha que altera o ambiente', () => {
    const source = ['const a = 1;', `${ENV}.A = '1';`, '', `delete ${ENV}.A;`].join('\n');
    expect(findEnvMutations(source)).toEqual([2, 4]);
  });
});

describe('checkForksPool', () => {
  const forks = ['src/upstream.test.ts'];

  it('acusa o arquivo fora da lista que altera o ambiente', () => {
    const result = checkForksPool({
      files: [
        { path: 'src/upstream.test.ts', source: `delete ${ENV}.A;` },
        { path: 'src/nosso.test.ts', source: `\n${ENV}.A = '1';` },
        { path: 'src/limpo.test.ts', source: `vi.stubEnv('A', '1');` },
      ],
      forks,
    });
    expect(result).toEqual({
      violations: [{ path: 'src/nosso.test.ts', lines: [2] }],
      missing: [],
    });
  });

  it('acusa o nome da lista que não existe mais', () => {
    const result = checkForksPool({
      files: [{ path: 'src/outro.test.ts', source: '' }],
      forks,
    });
    expect(result).toEqual({ violations: [], missing: ['src/upstream.test.ts'] });
  });

  it('explica a saída de cada problema', () => {
    const report = formatForksPoolReport({
      violations: [{ path: 'src/nosso.test.ts', lines: [2, 5] }],
      missing: ['src/velho.test.ts'],
    });
    expect(report).toContain('src/nosso.test.ts:2,5');
    expect(report).toContain('vi.stubEnv');
    expect(report).toContain('cloudflare/vitest-forks.mjs');
    expect(report).toContain('src/velho.test.ts');
  });
});

describe('escapeGlob', () => {
  it('escapa os colchetes e parênteses das rotas do Next', () => {
    expect(escapeGlob('src/app/(main)/[id]/a.test.tsx')).toBe(
      'src/app/\\(main\\)/\\[id\\]/a.test.tsx',
    );
  });

  it('os globs da lista são os caminhos escapados, na mesma ordem', () => {
    expect(FORKS_POOL_GLOBS).toEqual(FORKS_POOL_FILES.map(escapeGlob));
    expect(FORKS_POOL_GLOBS.map(glob => glob.replace(/\\(.)/g, '$1'))).toEqual(FORKS_POOL_FILES);
  });
});

describe('pool forks do Vitest', () => {
  it('a lista tem só os 10 arquivos do upstream, sem repetição', () => {
    expect(FORKS_POOL_FILES).toHaveLength(10);
    expect(new Set(FORKS_POOL_FILES).size).toBe(10);
  });

  it('nenhum teste fora da lista altera process.env direto e todo nome da lista existe', () => {
    const files = repoTestFiles();
    expect(files.length).toBeGreaterThan(250);
    const result = checkForksPool({ files, forks: FORKS_POOL_FILES });
    expect(formatForksPoolReport(result)).toBe('');
  });
});
