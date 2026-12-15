'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingScreen } from '@/components/ds/LoadingScreen';
import { getClientAuthToken } from '@/lib/client';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { getItem } from '@/lib/storage';
import { getRootDestination } from './root-redirect';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(
      getRootDestination({
        cloudMode: !!process.env.cloudMode,
        hasToken: !!getClientAuthToken(),
        lastTeam: getItem(LAST_TEAM_CONFIG),
      }),
    );
  }, [router]);

  return <LoadingScreen />;
}
