import { describe, expect, it } from 'vitest';
import { labels } from '@/components/messages';
import { getRoleLabel, getUserMenuItems, THEME_OPTIONS } from './userMenu';

// E1.2.2 (UMR-178): o que o menu do usuário mostra para cada papel e em cada modo (L5.2).
const ids = (options: Parameters<typeof getUserMenuItems>[0]) =>
  getUserMenuItems(options).map(item => item.id);

describe('itens do menu do usuário', () => {
  it('admin fora do Cloud: Administrador antes da divisória e do Sair', () => {
    expect(ids({ isAdmin: true, cloudMode: false })).toEqual([
      'settings',
      'language',
      'theme',
      'admin',
      'separator',
      'logout',
    ]);
  });

  it('usuário comum fora do Cloud: sem Administrador', () => {
    expect(ids({ isAdmin: false, cloudMode: false })).toEqual([
      'settings',
      'language',
      'theme',
      'separator',
      'logout',
    ]);
  });

  it('no Cloud: Documentação e Suporte, nunca Administrador', () => {
    expect(ids({ isAdmin: true, cloudMode: true })).toEqual([
      'settings',
      'language',
      'theme',
      'docs',
      'support',
      'separator',
      'logout',
    ]);
  });

  it('os rótulos são chaves que existem em labels', () => {
    const items = getUserMenuItems({ isAdmin: true, cloudMode: false });
    expect(items.filter(item => item.label).map(item => labels[item.label as string])).toEqual([
      'label.settings',
      'label.language',
      'label.theme',
      'label.admin',
      'label.logout',
    ]);
  });

  it('Sair não é destrutivo: sem a variante danger', () => {
    const logout = getUserMenuItems({ isAdmin: false, cloudMode: false }).find(
      item => item.id === 'logout',
    );
    expect(logout).not.toHaveProperty('variant');
  });

  it('documentação abre em outra aba; os outros navegam na mesma', () => {
    const items = getUserMenuItems({ isAdmin: false, cloudMode: true });
    expect(items.find(item => item.id === 'docs')).toMatchObject({ target: '_blank' });
    expect(items.find(item => item.id === 'support')).not.toHaveProperty('target');
  });
});

describe('função no cartão', () => {
  it('cada papel tem o seu texto, e o desconhecido cai em usuário', () => {
    expect(getRoleLabel('admin')).toBe('admin');
    expect(getRoleLabel('user')).toBe('user');
    expect(getRoleLabel('view-only')).toBe('viewOnly');
    expect(getRoleLabel('qualquer')).toBe('user');
  });
});

describe('submenu de tema', () => {
  it('só Claro e Escuro, pelo i18n e sem ícone', () => {
    expect(THEME_OPTIONS).toEqual([
      { id: 'light', label: 'light' },
      { id: 'dark', label: 'dark' },
    ]);
  });
});
