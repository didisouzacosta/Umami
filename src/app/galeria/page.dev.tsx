import type { Metadata } from 'next';
import { Galeria } from './Galeria';

// Só existe no `next dev` (src/lib/page-extensions.ts).
export const metadata: Metadata = { title: 'Galeria de componentes' };

export default function GaleriaPage() {
  return <Galeria />;
}
