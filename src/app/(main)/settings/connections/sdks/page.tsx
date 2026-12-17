import type { Metadata } from 'next';
import { SdksPage } from './SdksPage';

export default function () {
  return <SdksPage />;
}

export const metadata: Metadata = {
  title: 'SDKs',
};
