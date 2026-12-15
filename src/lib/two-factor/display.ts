/** O segredo do 2FA em grupos de 4, só para ler e digitar; copiar usa o valor puro. */
export function groupSecret(secret: string | null | undefined) {
  return secret?.match(/.{1,4}/g)?.join(' ') ?? '';
}
