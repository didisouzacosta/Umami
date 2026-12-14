// Regras do modal (E0.5.3): tamanho, forma na tela e quando pode fechar. O visual está em
// `components/ds/Modal`.

/** P 400, M 600, G 800 e tela cheia (até 1320 px). */
export type ModalSize = 'P' | 'M' | 'G' | 'full';

/** Centrado sobre o fundo, painel que sobe de baixo ou a tela toda. */
export type ModalShape = 'center' | 'sheet' | 'fullscreen';

/** `fillPhone`: no celular, ocupa a tela mesmo sendo P ou M. */
export function getModalShape(
  size: ModalSize,
  { isPhone, fillPhone = false }: { isPhone: boolean; fillPhone?: boolean },
): ModalShape {
  if (!isPhone) return 'center';
  return fillPhone || size === 'G' || size === 'full' ? 'fullscreen' : 'sheet';
}

/** Vale para Esc, × e clique fora. Quem fecha pelo código (`close`) não passa por aqui. */
export function canCloseModal({
  isSending = false,
  isRequired = false,
}: {
  isSending?: boolean;
  isRequired?: boolean;
}) {
  return !isSending && !isRequired;
}
