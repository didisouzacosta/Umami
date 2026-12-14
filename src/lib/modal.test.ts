import { describe, expect, it } from 'vitest';
import {
  canCloseModal,
  getModalShape,
  getReturnTarget,
  type ModalSize,
  shouldReturnFocus,
} from './modal';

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

describe('shouldReturnFocus', () => {
  const addButton = () => document.body.appendChild(document.createElement('button'));

  it('devolve ao botão de antes quando o foco ficou sem dono', () => {
    expect(shouldReturnFocus(addButton(), document.body)).toBe(true);
    expect(shouldReturnFocus(addButton(), null)).toBe(true);
  });

  it('não tira o foco de onde a pessoa já está', () => {
    expect(shouldReturnFocus(addButton(), addButton())).toBe(false);
  });

  it('não faz nada sem botão ou quando ele saiu da tela, como na linha excluída', () => {
    const removed = addButton();
    removed.remove();
    expect(shouldReturnFocus(null, document.body)).toBe(false);
    expect(shouldReturnFocus(removed, document.body)).toBe(false);
  });
});

describe('getReturnTarget', () => {
  it('é o próprio elemento fora de um menu', () => {
    document.body.innerHTML = '<button id="a"></button>';
    const button = document.getElementById('a');
    expect(getReturnTarget(button)).toBe(button);
    expect(getReturnTarget(null)).toBeNull();
  });

  it('do item de menu, que some, vai ao botão do menu, mesmo em submenu', () => {
    document.body.innerHTML = `
      <button id="abre"></button>
      <div role="menu" aria-labelledby="abre"><div role="menuitem" id="sub"></div></div>
      <div role="menu" aria-labelledby="sub"><div role="menuitem" id="item"></div></div>`;
    const button = document.getElementById('abre');
    expect(getReturnTarget(document.getElementById('sub'))).toBe(button);
    expect(getReturnTarget(document.getElementById('item'))).toBe(button);
  });

  it('não há destino quando o menu não diz qual é o botão', () => {
    document.body.innerHTML = '<div role="menu"><div role="menuitem" id="item"></div></div>';
    expect(getReturnTarget(document.getElementById('item'))).toBeNull();

    document.body.innerHTML = `
      <div role="menu" aria-labelledby="titulo">
        <p id="titulo"></p><div role="menuitem" id="item"></div>
      </div>`;
    expect(getReturnTarget(document.getElementById('item'))).toBeNull();
  });
});
