'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingScreen } from '@/components/ds/LoadingScreen';
import { setClientAuthToken } from '@/lib/client';
import { isSafeRedirectUrl } from './sso-redirect';

export function SSOPage() {
  const router = useRouter();
  const search = useSearchParams();
  const url = search.get('url');
  const token = search.get('token');

  useEffect(() => {
    // Sem url ou sem token não há para onde ir: volta à raiz em vez de girar para sempre.
    if (!url || !token) {
      router.push('/');
      return;
    }

    if (!isSafeRedirectUrl(url, window.location.origin)) {
      router.push('/');
      return;
    }

    setClientAuthToken(token);
    router.push(url);
  }, [router, url, token]);

  return <LoadingScreen />;
}
