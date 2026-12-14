import { useState } from 'react';

/**
 * O valor que descreve os dados na tela. Enquanto os novos não chegam (`isPlaceholderData`), os
 * antigos continuam visíveis, e o rótulo e o formato têm de seguir os antigos. Um objeto ou uma
 * lista precisa ser estável entre renders (`useMemo`).
 */
export function useShownValue<T>(value: T, isPlaceholderData: boolean): T {
  const [shown, setShown] = useState(() => value);
  if (!isPlaceholderData && shown !== value) setShown(() => value);
  return isPlaceholderData ? shown : value;
}
