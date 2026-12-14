import { describe, expect, it } from 'vitest';
import { getModalFormButtons } from './modal-form';

const texts = { save: 'Salvar', saving: 'Salvando', tryAgain: 'Tentar de novo' };
const buttons = (options: Parameters<typeof getModalFormButtons>[0]) =>
  getModalFormButtons(options, texts);

describe('getModalFormButtons', () => {
  it('parado: "Salvar" e tudo habilitado', () => {
    expect(buttons({})).toEqual({
      submitLabel: 'Salvar',
      isLoading: false,
      isSubmitDisabled: false,
      isCancelDisabled: false,
    });
  });

  it('enviando: "Salvando", com o indicador e tudo travado', () => {
    expect(buttons({ isSending: true })).toEqual({
      submitLabel: 'Salvando',
      isLoading: true,
      isSubmitDisabled: true,
      isCancelDisabled: true,
    });
  });

  it('erro: "Tentar de novo", e os comandos voltam', () => {
    expect(buttons({ hasError: true })).toEqual({
      submitLabel: 'Tentar de novo',
      isLoading: false,
      isSubmitDisabled: false,
      isCancelDisabled: false,
    });
  });

  it('tentando de novo, o envio vale mais que o erro anterior', () => {
    expect(buttons({ isSending: true, hasError: true })).toMatchObject({
      submitLabel: 'Salvando',
      isLoading: true,
      isSubmitDisabled: true,
      isCancelDisabled: true,
    });
  });

  it('os outros botões (Entrar, Transferir) mantêm o rótulo enquanto enviam', () => {
    expect(buttons({ submitLabel: 'Entrar' }).submitLabel).toBe('Entrar');
    expect(buttons({ submitLabel: 'Entrar', isSending: true })).toMatchObject({
      submitLabel: 'Entrar',
      isLoading: true,
    });
    expect(buttons({ submitLabel: 'Entrar', hasError: true }).submitLabel).toBe('Tentar de novo');
  });

  it('o bloqueio do formulário vale em qualquer estado e não trava o Cancelar', () => {
    expect(buttons({ isBlocked: true })).toMatchObject({
      isSubmitDisabled: true,
      isCancelDisabled: false,
    });
    expect(buttons({ isBlocked: true, hasError: true })).toMatchObject({
      isSubmitDisabled: true,
      isCancelDisabled: false,
    });
  });
});
