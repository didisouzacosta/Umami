// /logout (E2.3.1): encerra a sessão no servidor antes de apagar o token e sai mesmo se a API falhar.
import { describe, expect, it, vi } from 'vitest';
import { type LogoutDeps, runLogout } from './logout-flow';

function setup(overrides: Partial<LogoutDeps> = {}) {
  const calls: string[] = [];
  const deps: LogoutDeps = {
    post: vi.fn(async (url: string) => {
      calls.push(`post ${url}`);
    }),
    removeToken: vi.fn(() => {
      calls.push('removeToken');
    }),
    clearUser: vi.fn(() => {
      calls.push('clearUser');
    }),
    navigate: vi.fn((href: string) => {
      calls.push(`navigate ${href}`);
    }),
    basePath: '',
    ...overrides,
  };
  return { deps, calls };
}

describe('runLogout', () => {
  it('chama POST /auth/logout antes de apagar o token, depois limpa o usuário e vai para o login', async () => {
    const { deps, calls } = setup();

    await runLogout(deps);

    expect(calls).toEqual(['post /auth/logout', 'removeToken', 'clearUser', 'navigate /login']);
  });

  it('apaga o token e navega mesmo se a API falhar', async () => {
    const { deps, calls } = setup();
    deps.post = vi.fn(async () => {
      calls.push('post falhou');
      throw new Error('500');
    });

    await expect(runLogout(deps)).resolves.toBeUndefined();

    expect(calls).toEqual(['post falhou', 'removeToken', 'clearUser', 'navigate /login']);
  });

  it('usa o basePath no destino', async () => {
    const { deps } = setup({ basePath: '/analytics' });

    await runLogout(deps);

    expect(deps.navigate).toHaveBeenCalledWith('/analytics/login');
  });

  it('sem basePath definido, vai para /login', async () => {
    const { deps } = setup({ basePath: undefined });

    await runLogout(deps);

    expect(deps.navigate).toHaveBeenCalledWith('/login');
  });
});
