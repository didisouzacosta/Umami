// Fluxo do /logout (E2.3.1), com as dependências injetadas para teste.
export interface LogoutDeps {
  post: (url: string) => Promise<unknown>;
  removeToken: () => void;
  clearUser: () => void;
  navigate: (href: string) => void;
  basePath?: string;
}

export async function runLogout({
  post,
  removeToken,
  clearUser,
  navigate,
  basePath = '',
}: LogoutDeps): Promise<void> {
  try {
    // Vai antes de apagar o token: o servidor encerra a sessão que ele autentica.
    await post('/auth/logout');
  } catch {
    // O logout local abaixo acontece mesmo se a chamada ao servidor falhar.
  } finally {
    removeToken();
    clearUser();
    navigate(`${basePath}/login`);
  }
}
