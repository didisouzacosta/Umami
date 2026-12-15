// Cabeçalho do componente do quadro (E0.6.11), conferido contra a L10.3. Lê o código: o projeto não
// tem teste de interface.
import { expect, it } from 'vitest';
import { readSource } from '@/test/css-rules';

it('em 375, o título não encosta no selo do site: 16 entre eles, como no cabeçalho do cartão', () => {
  const column = readSource('src/app/(main)/boards/[boardId]/BoardViewColumn.tsx').replace(
    /\s+/g,
    ' ',
  );
  expect(column).toMatch(
    /<Row justifyContent=\{title \? 'space-between' : 'flex-end'\} alignItems="center" gap="4" ?>/,
  );
});

it('o selo fica numa linha só e quem quebra é o título, sem passar da largura do cartão', () => {
  const column = readSource('src/app/(main)/boards/[boardId]/BoardViewColumn.tsx').replace(
    /\s+/g,
    ' ',
  );
  expect(column).toMatch(
    /<Box flexShrink="0" maxWidth="calc\(100% - var\(--spacing\) \* 32\)"> <BoardEntityBadge \{\.\.\.entityBadge\} \/> <\/Box>/,
  );
  expect(column).toMatch(
    /<Heading style=\{\{ minWidth: 0, overflowWrap: 'anywhere' \}\}>\{title\}<\/Heading>/,
  );
  // O selo é o mesmo do cabeçalho do quadro, onde ele pode encolher ao lado dos botões.
  expect(readSource('src/app/(main)/boards/BoardEntityBadge.tsx')).not.toContain('flexShrink');
});
