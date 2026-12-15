'use client';
import { useEffect } from 'react';
import { LoadingScreen } from '@/components/ds/LoadingScreen';
import { useApi } from '@/components/hooks';
import { removeClientAuthToken } from '@/lib/client';
import { setUser } from '@/store/app';
import { runLogout } from './logout-flow';

export function LogoutPage() {
  const { post } = useApi();

  useEffect(() => {
    runLogout({
      post,
      removeToken: removeClientAuthToken,
      clearUser: () => setUser(null),
      navigate: href => {
        window.location.href = href;
      },
      basePath: process.env.basePath,
    });
  }, [post]);

  return <LoadingScreen />;
}
