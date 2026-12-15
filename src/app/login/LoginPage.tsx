'use client';
import { useRouter } from 'next/navigation';
import { type PropsWithChildren, useEffect } from 'react';
import { LoadingScreen } from '@/components/ds/LoadingScreen';
import { useLoginQuery } from '@/components/hooks';
import { AuthLayout } from './AuthLayout';
import { LoginForm } from './LoginForm';

export function LoginPageWrapper({ children }: PropsWithChildren) {
  const { user, isLoading } = useLoginQuery();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  if (isLoading || user) {
    return <LoadingScreen />;
  }

  return <AuthLayout>{children}</AuthLayout>;
}

export function LoginPage() {
  return (
    <LoginPageWrapper>
      <LoginForm />
    </LoginPageWrapper>
  );
}
