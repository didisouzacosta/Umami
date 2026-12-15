// Botões do formulário em modal por estado (E0.5.5): parado, enviando e erro. O visual está em
// `components/ds/ModalForm`.

export function getModalFormButtons(
  {
    isSending = false,
    hasError = false,
    isBlocked = false,
    submitLabel,
  }: {
    isSending?: boolean;
    hasError?: boolean;
    /** O formulário ainda não pode ser enviado (falta escolher algo). */
    isBlocked?: boolean;
    /** Rótulo próprio (Entrar, Transferir). Sem ele, o botão é o de salvar. */
    submitLabel?: string;
  },
  texts: { save: string; saving: string; tryAgain: string },
) {
  const idleLabel = submitLabel ?? texts.save;
  const sendingLabel = submitLabel ?? texts.saving;

  return {
    submitLabel: isSending ? sendingLabel : hasError ? texts.tryAgain : idleLabel,
    isLoading: isSending,
    isSubmitDisabled: isSending || isBlocked,
    isCancelDisabled: isSending,
  };
}
