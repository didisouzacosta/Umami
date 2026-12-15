'use client';
import { Button, LoadingButton, TextField } from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useId, useReducer, useRef } from 'react';
import { OtpInput } from '@/components/common/OtpInput';
import { Alert } from '@/components/ds/Alert';
import { useLocale, useMessages, useTwoFactorVerifyMutation } from '@/components/hooks';
import { ShieldCheck } from '@/components/icons';
import { setClientAuthToken } from '@/lib/client';
import { consumeReturnUrl } from '@/lib/return-url';
import { setUser } from '@/store/app';
import { AuthActions, AuthHeader, AuthStack } from '../AuthLayout';
import styles from './LoginTwoFactorPage.module.css';
import {
  buildVerifyRequest,
  canSubmit,
  formatLockTime,
  initialTwoFactorState,
  isLockOver,
  readVerifyError,
  takePartialToken,
  twoFactorReducer,
} from './two-factor-flow';

// Segunda etapa do login (E2.2.2, UMR-188), no visual da L6.3: código do aplicativo, código de
// reserva, verificando, erro abaixo do campo e bloqueio no Alert de aviso.
export function LoginTwoFactorPage() {
  const { t, labels, messages } = useMessages();
  const { locale } = useLocale();
  const router = useRouter();
  const { mutateAsync } = useTwoFactorVerifyMutation();
  const partialTokenRef = useRef<string | null>(null);
  const [state, dispatch] = useReducer(twoFactorReducer, initialTwoFactorState);
  const labelId = useId();
  const { lockedUntil } = state;
  const locked = !!lockedUntil;

  // Sem o partial token (ex.: recarregou a página), volta ao login.
  useEffect(() => {
    const token = takePartialToken(sessionStorage);
    if (!token) {
      router.replace('/login');
      return;
    }
    partialTokenRef.current = token;
  }, [router]);

  // Bloqueado até a hora; depois, tudo volta.
  useEffect(() => {
    if (!lockedUntil) return;
    const interval = setInterval(() => {
      if (isLockOver(lockedUntil, new Date())) {
        dispatch({ type: 'unlock' });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedUntil]);

  const verify = async (value: string) => {
    const partialToken = partialTokenRef.current;
    if (!partialToken) {
      router.replace('/login');
      return;
    }

    dispatch({ type: 'submit' });

    try {
      const data = await mutateAsync(buildVerifyRequest(partialToken, state.mode, value));
      setClientAuthToken(data.token);
      setUser(data.user);
      router.push(consumeReturnUrl() ?? '/');
    } catch (err) {
      dispatch({ type: 'failure', result: readVerifyError(err) });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit(state)) {
      verify(state.mode === 'backup' ? state.backupCode : state.code);
    }
  };

  // O sexto dígito (digitado ou colado) já envia.
  const handleComplete = (value: string) => {
    if (!locked && !state.verifying) {
      verify(value);
    }
  };

  const error = state.error && (
    <p role="alert" className={styles.error}>
      {t(state.error)}
    </p>
  );

  return (
    <AuthStack>
      <AuthHeader
        icon={<ShieldCheck />}
        title={t(labels.twoFactorLogin)}
        description={state.mode === 'code' ? t(messages.twoFactorLoginDescription) : undefined}
      />

      {lockedUntil && (
        <Alert
          variant="warning"
          role="alert"
          title={t(messages.twoFactorLockedMessage, {
            time: formatLockTime(lockedUntil, locale),
          })}
        />
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {state.mode === 'code' ? (
          <div className={styles.code}>
            <p id={labelId} className={styles.codeLabel}>
              {t(labels.twoFactorEnterCode)}
            </p>
            <div role="group" aria-labelledby={labelId}>
              <OtpInput
                value={state.code}
                onChange={value => dispatch({ type: 'code', value })}
                onComplete={handleComplete}
                invalid={!!state.error}
                disabled={locked}
                readOnly={state.verifying}
                autoFocus
              />
            </div>
            {error}
          </div>
        ) : (
          <div className={styles.backup}>
            <TextField
              label={t(labels.twoFactorBackupCode)}
              value={state.backupCode}
              onChange={value => dispatch({ type: 'backupCode', value })}
              aria-invalid={!!state.error || undefined}
              isDisabled={locked}
              isReadOnly={state.verifying}
              autoComplete="off"
              autoFocus
            />
            {error}
          </div>
        )}

        <AuthActions>
          <LoadingButton
            type="submit"
            variant="primary"
            isLoading={state.verifying}
            // Verificando, o botão fica cheio com o spinner (o LoadingButton já o desabilita).
            isDisabled={!state.verifying && !canSubmit(state)}
          >
            {t(labels.twoFactorVerify)}
          </LoadingButton>
          <Button variant="quiet" onPress={() => dispatch({ type: 'toggle' })}>
            {state.mode === 'code' ? t(labels.twoFactorUseBackup) : t(labels.twoFactorUseApp)}
          </Button>
        </AuthActions>
      </form>
    </AuthStack>
  );
}
