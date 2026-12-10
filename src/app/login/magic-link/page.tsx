import type { Metadata } from 'next';
import { MagicLinkPage } from './MagicLinkPage';

export const dynamic = 'force-dynamic';

export default async function () {
  if (process.env.DISABLE_LOGIN || process.env.CLOUD_MODE) {
    return null;
  }

  return <MagicLinkPage />;
}

// O token chega na URL: nenhum pedido que sai desta página leva a URL no Referer. O cabeçalho
// `Referrer-Policy` da rota (next.config.ts) vale antes de o HTML carregar; esta meta é a reserva.
export const metadata: Metadata = {
  title: 'Login',
  referrer: 'no-referrer',
};
