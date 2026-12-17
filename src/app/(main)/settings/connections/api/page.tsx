import type { Metadata } from 'next';
import { ApiPage } from './ApiPage';

export default function () {
  return <ApiPage />;
}

export const metadata: Metadata = {
  title: 'API',
};
