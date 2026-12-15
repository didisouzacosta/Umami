// Nenhuma tela de erro mostra detalhe interno (E1.4): nem a mensagem, nem a pilha do erro.
// O ErrorBoundary continua mandando os dois para o console.
import { describe, expect, it } from 'vitest';
import { readSource } from '@/test/css-rules';

const SCREENS = {
  boundary: 'src/components/common/ErrorBoundary.tsx',
  pageBody: 'src/components/common/PageBody.tsx',
  route: 'src/app/(main)/error.tsx',
  state: 'src/components/common/ErrorState.tsx',
};

describe.each(Object.entries(SCREENS))('%s', (_, path) => {
  const source = readSource(path);

  it('não põe a mensagem nem a pilha na tela', () => {
    expect(source).not.toBe('');
    expect(source).not.toMatch(/\.message\b|\.stack\b|<pre\b/);
  });
});

it('o ErrorBoundary e o PageBody usam o estado de erro, os dois com Tentar de novo', () => {
  const boundary = readSource(SCREENS.boundary);
  const pageBody = readSource(SCREENS.pageBody);

  expect(boundary).toMatch(/<ErrorState\b[^>]*onRetry=\{resetErrorBoundary\}/);
  expect(pageBody).toMatch(/<ErrorState\b[^>]*onRetry=\{onRetry\}/);
  expect(pageBody).not.toMatch(/<Alert\b/);
});

it('quem passa erro ao PageBody passa também como tentar de novo', () => {
  const realtime = readSource('src/app/(main)/websites/[websiteId]/realtime/RealtimePage.tsx');
  expect(realtime).toMatch(/<PageBody\b[^>]*error=\{error\}[^>]*onRetry=\{\(\) => refetch\(\)\}/);
});

it('dentro do PageBody o título é h2: o h1 é do cabeçalho da página', () => {
  expect(readSource(SCREENS.pageBody)).toMatch(/<ErrorState\b[^>]*heading="h2"/);
  expect(readSource(SCREENS.state)).toMatch(/heading: Heading = 'h1'/);
});

it('o ErrorBoundary continua registrando o erro no console', () => {
  expect(readSource(SCREENS.boundary)).toMatch(/onError=\{logError\}/);
});
