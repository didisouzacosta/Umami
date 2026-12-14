// Regras da confirmação (E0.5.4): quando o botão libera e o que ele diz. O visual está em
// `components/ds/Confirmation`.

/** Com palavra para digitar, o texto precisa ser igual a ela, sem aparar nem ignorar maiúsculas. */
export function canConfirm({
  confirmationValue,
  typed,
  isSending = false,
}: {
  confirmationValue?: string;
  typed?: string;
  isSending?: boolean;
}) {
  if (isSending) return false;
  if (confirmationValue === undefined) return true;
  return confirmationValue !== '' && typed === confirmationValue;
}

/** Sem `sendingLabel`, o rótulo fica o mesmo enquanto envia, com o indicador ao lado. */
export function getConfirmLabel<T>({
  label,
  sendingLabel,
  retryLabel,
  isSending = false,
  hasError = false,
}: {
  label: T;
  sendingLabel?: T;
  retryLabel: T;
  isSending?: boolean;
  hasError?: boolean;
}) {
  if (isSending) return sendingLabel ?? label;
  return hasError ? retryLabel : label;
}
