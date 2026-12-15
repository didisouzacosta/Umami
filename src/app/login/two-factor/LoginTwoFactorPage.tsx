'use client';
import {
  Button,
  Column,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Text,
  TextField,
} from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { OtpInput } from '@/components/common/OtpInput';
import { useMessages, useTwoFactorVerifyMutation } from '@/components/hooks';
import { setClientAuthToken } from '@/lib/client';
import { consumeReturnUrl } from '@/lib/return-url';
import { setUser } from '@/store/app';
import { AuthHeader } from '../AuthLayout';
import styles from './LoginTwoFactorPage.module.css';

export function LoginTwoFactorPage() {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const router = useRouter();
  const { mutateAsync, isPending } = useTwoFactorVerifyMutation();
  const partialTokenRef = useRef<string | null>(null);
  const [useBackup, setUseBackup] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [lockUntil, setLockUntil] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Redirect to the login page when no token
  useEffect(() => {
    const token = sessionStorage.getItem('umami.partial-token');
    if (!token) {
      router.replace('/login');
      return;
    }
    sessionStorage.removeItem('umami.partial-token');
    partialTokenRef.current = token;
  }, [router]);

  // Keep the locked state until the time is up
  useEffect(() => {
    if (!lockUntil) return;
    const interval = setInterval(() => {
      if (new Date() >= lockUntil) {
        setLockUntil(null);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockUntil]);

  const submitVerification = async (token?: string, backupCode?: string) => {
    const partialToken = partialTokenRef.current;
    if (!partialToken) {
      router.replace('/login');
      return;
    }

    setError(null);

    try {
      const data = await mutateAsync({ partialToken, token, backupCode });
      setClientAuthToken(data.token);
      setUser(data.user);
      router.push(consumeReturnUrl() ?? '/');
    } catch (err: any) {
      if (err.lockedUntil) {
        setLockUntil(new Date(err.lockedUntil));
      }
      setOtpValue('');
      setError(getErrorMessage(err));
    }
  };

  const handleSubmit = async (data: any) => {
    await submitVerification(
      useBackup ? undefined : otpValue,
      useBackup ? data.backupCode : undefined,
    );
  };

  const lockMessage = lockUntil
    ? t(messages.twoFactorLockedMessage, {
        time: lockUntil.toLocaleTimeString(),
      })
    : null;

  return (
    // A marca e a largura vêm da moldura de autenticação (AuthLayout); tudo centralizado, como na L6.3.
    // Os textos e o resto do visual mudam na E2.2.
    <div className={styles.content}>
      <Column gap="4">
        <AuthHeader
          title={t(labels.twoFactorLogin)}
          description={t(messages.twoFactorLoginDescription)}
        />

        {!!lockUntil && lockMessage && (
          <Text style={{ color: 'var(--zen-status-error)' }}>{lockMessage}</Text>
        )}

        <Form onSubmit={handleSubmit} error={error ?? undefined} defaultValues={{ backupCode: '' }}>
          {!useBackup ? (
            <Column gap="2">
              <Text weight="bold">{t(labels.twoFactorEnterCode)}</Text>
              <div className={styles.code}>
                <OtpInput
                  value={otpValue}
                  onChange={val => {
                    setOtpValue(val);
                    if (error) setError(null);
                  }}
                  onComplete={val => submitVerification(val)}
                  disabled={!!lockUntil}
                  readOnly={isPending}
                  autoFocus
                />
              </div>
            </Column>
          ) : (
            <FormField label={t(labels.twoFactorBackupCode)} name="backupCode">
              <TextField autoComplete="off" autoFocus />
            </FormField>
          )}

          <FormButtons>
            <FormSubmitButton
              variant="primary"
              style={{ flex: 1 }}
              isDisabled={
                !!lockUntil || isPending || (!useBackup && (otpValue.length !== 6 || !!error))
              }
            >
              {t(labels.twoFactorVerify)}
            </FormSubmitButton>
          </FormButtons>
        </Form>

        <Button variant="quiet" onPress={() => setUseBackup(v => !v)}>
          {useBackup ? t(labels.twoFactorLogin) : t(labels.twoFactorUseBackup)}
        </Button>
      </Column>
    </div>
  );
}
