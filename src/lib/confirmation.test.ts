import { describe, expect, it } from 'vitest';
import { canConfirm, getConfirmLabel } from './confirmation';

describe('canConfirm', () => {
  it('sem palavra para digitar, confirma direto', () => {
    expect(canConfirm({ typed: '' })).toBe(true);
  });

  it('com palavra, só quando o texto confere por inteiro', () => {
    for (const confirmationValue of ['DELETE', 'RESET']) {
      expect(canConfirm({ confirmationValue, typed: confirmationValue })).toBe(true);
      for (const typed of [
        undefined,
        '',
        confirmationValue.slice(0, -1),
        confirmationValue.toLowerCase(),
        ` ${confirmationValue}`,
        `${confirmationValue} `,
      ]) {
        expect(canConfirm({ confirmationValue, typed }), `"${typed}"`).toBe(false);
      }
    }
  });

  it('palavra vazia é erro de quem chama: nunca libera', () => {
    expect(canConfirm({ confirmationValue: '', typed: '' })).toBe(false);
  });

  it('não confirma de novo enquanto envia', () => {
    expect(canConfirm({ isSending: true })).toBe(false);
    expect(canConfirm({ confirmationValue: 'DELETE', typed: 'DELETE', isSending: true })).toBe(
      false,
    );
  });
});

describe('getConfirmLabel', () => {
  const labels = { label: 'Excluir', sendingLabel: 'Excluindo', retryLabel: 'Tentar de novo' };

  it('padrão, enviando e erro', () => {
    expect(getConfirmLabel(labels)).toBe('Excluir');
    expect(getConfirmLabel({ ...labels, isSending: true })).toBe('Excluindo');
    expect(getConfirmLabel({ ...labels, hasError: true })).toBe('Tentar de novo');
  });

  it('tentando de novo, vale o envio', () => {
    expect(getConfirmLabel({ ...labels, isSending: true, hasError: true })).toBe('Excluindo');
  });

  it('sem gerúndio, o rótulo fica enquanto envia', () => {
    expect(getConfirmLabel({ label: 'Sair', retryLabel: 'Tentar de novo', isSending: true })).toBe(
      'Sair',
    );
  });
});
