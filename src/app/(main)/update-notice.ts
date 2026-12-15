export interface UpdateNoticeConditions {
  nodeEnv?: string;
  isAdmin?: boolean;
  updatesDisabled?: boolean;
  privateMode?: boolean;
  pathname: string;
  cloudMode?: string | boolean;
  dismissed?: boolean;
}

/**
 * Quando o aviso de nova versão aparece: só para admin, em produção, sem DISABLE_UPDATES nem
 * PRIVATE_MODE, fora das páginas compartilhadas e da nuvem, e enquanto não foi dispensado.
 */
export function shouldShowUpdateNotice({
  nodeEnv,
  isAdmin,
  updatesDisabled,
  privateMode,
  pathname,
  cloudMode,
  dismissed,
}: UpdateNoticeConditions): boolean {
  return (
    nodeEnv === 'production' &&
    !!isAdmin &&
    !updatesDisabled &&
    !privateMode &&
    !pathname.includes('/share/') &&
    !cloudMode &&
    !dismissed
  );
}
