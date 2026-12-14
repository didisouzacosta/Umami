// O que a tela mostra como "—". Zero é um valor.
export function isBlank(value: unknown) {
  return value === null || value === undefined || value === false || value === '';
}
