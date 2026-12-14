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

/** No modal sem botão próprio (aberto por menu): só devolve o foco se ninguém ficou com ele. */
export function shouldReturnFocus(previous: Element | null, active: Element | null) {
  return !!previous?.isConnected && (!active || active === document.body);
}

/** Quem recebe o foco de volta. O item de menu some ao abrir o modal: vale o botão do menu. */
export function getReturnTarget(element: HTMLElement | null): HTMLElement | null {
  const menu = element?.closest('[role="menu"]');
  if (!menu) return element;
  const label = document.getElementById(menu.getAttribute('aria-labelledby') ?? '');
  // O menu também pode ter um título próprio, que não é botão.
  return menu.contains(label) ? null : getReturnTarget(label);
}
