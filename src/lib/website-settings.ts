// Cartão "Dados do site" das configurações (E3.2.2). O visual está em `WebsiteEditForm`.

/** O que vai para `/websites/{id}`: os valores do formulário, menos o `shareId`. */
export function getWebsiteUpdateData<T extends Record<string, unknown>>(
  values: T,
): Omit<T, 'shareId'> {
  const { shareId: _shareId, ...data } = values;
  return data;
}
