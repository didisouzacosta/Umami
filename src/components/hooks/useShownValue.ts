import { useState } from 'react';

/**
 * O valor que descreve os dados na tela. Enquanto os novos não chegam (`isPlaceholderData`), os
 * antigos continuam visíveis, e o rótulo e o formato têm de seguir os antigos.
 */
export function useShownValue<T extends string | number | boolean | undefined>(
  value: T,
  isPlaceholderData: boolean,
): T {
  const [shown, setShown] = useState<T>(value);
  if (!isPlaceholderData && shown !== value) setShown(value);
  return isPlaceholderData ? shown : value;
}
