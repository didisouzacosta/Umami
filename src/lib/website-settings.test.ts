// O que o cartão "Dados do site" (E3.2.2) manda para `/websites/{id}`: tudo o que o formulário tem,
// menos o `shareId`, que é do compartilhamento.
import { describe, expect, it } from 'vitest';
import { getWebsiteUpdateData } from './website-settings';

describe('getWebsiteUpdateData', () => {
  it('tira o shareId e mantém o resto', () => {
    expect(
      getWebsiteUpdateData({
        id: '00000000-0000-0000-0000-000000000000',
        name: 'Loja Exemplo',
        domain: 'loja.exemplo.com.br',
        shareId: 'abc123',
        teamId: null,
      }),
    ).toEqual({
      id: '00000000-0000-0000-0000-000000000000',
      name: 'Loja Exemplo',
      domain: 'loja.exemplo.com.br',
      teamId: null,
    });
  });

  it('sem shareId, manda os mesmos campos', () => {
    expect(getWebsiteUpdateData({ name: 'Loja', domain: 'loja.com' })).toEqual({
      name: 'Loja',
      domain: 'loja.com',
    });
  });

  it('tira o shareId mesmo quando ele é nulo', () => {
    expect(getWebsiteUpdateData({ name: 'Loja', shareId: null })).not.toHaveProperty('shareId');
  });

  it('não mexe nos valores do formulário', () => {
    const values = { name: 'Loja', shareId: 'abc123' };
    getWebsiteUpdateData(values);
    expect(values).toEqual({ name: 'Loja', shareId: 'abc123' });
  });
});
