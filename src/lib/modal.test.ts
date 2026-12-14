import { describe, expect, it } from 'vitest';
import { canCloseModal, getModalShape, type ModalSize } from './modal';

describe('getModalShape', () => {
  it('fica centrado no tablet e no computador, em qualquer tamanho', () => {
    for (const size of ['P', 'M', 'G', 'full'] as ModalSize[]) {
      expect(getModalShape(size, { isPhone: false })).toBe('center');
    }
  });

  it('no celular, P e M viram painel inferior; G e tela cheia ocupam a tela', () => {
    expect(getModalShape('P', { isPhone: true })).toBe('sheet');
    expect(getModalShape('M', { isPhone: true })).toBe('sheet');
    expect(getModalShape('G', { isPhone: true })).toBe('fullscreen');
    expect(getModalShape('full', { isPhone: true })).toBe('fullscreen');
  });

  it('a opção de tela cheia vale para qualquer tamanho, e só no celular', () => {
    for (const size of ['P', 'M', 'G', 'full'] as ModalSize[]) {
      expect(getModalShape(size, { isPhone: true, fillPhone: true })).toBe('fullscreen');
      expect(getModalShape(size, { isPhone: false, fillPhone: true })).toBe('center');
    }
  });
});

describe('canCloseModal', () => {
  it('fecha com Esc, × e clique fora quando está parado', () => {
    expect(canCloseModal({})).toBe(true);
    expect(canCloseModal({ isSending: false, isRequired: false })).toBe(true);
  });

  it('não fecha enquanto envia', () => {
    expect(canCloseModal({ isSending: true })).toBe(false);
  });

  it('o obrigatório (2FA exigido, códigos de backup) nunca fecha', () => {
    expect(canCloseModal({ isRequired: true })).toBe(false);
    expect(canCloseModal({ isRequired: true, isSending: true })).toBe(false);
  });
});
