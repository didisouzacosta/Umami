// O que descreve os números na tela muda junto com eles, e não antes (E0.6.4).
import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useShownValue } from './useShownValue';

const render = (value: string, isPlaceholderData = false) =>
  renderHook(({ value, isPlaceholderData }) => useShownValue(value, isPlaceholderData), {
    initialProps: { value, isPlaceholderData },
  });

it('com os dados certos na tela, devolve o valor atual', () => {
  const { result, rerender } = render('prev');
  expect(result.current).toBe('prev');
  rerender({ value: 'yoy', isPlaceholderData: false });
  expect(result.current).toBe('yoy');
});

it('com os dados anteriores na tela, devolve o valor deles até os novos chegarem', () => {
  const { result, rerender } = render('prev');
  rerender({ value: 'yoy', isPlaceholderData: true });
  expect(result.current).toBe('prev');
  rerender({ value: 'yoy', isPlaceholderData: false });
  expect(result.current).toBe('yoy');
});
