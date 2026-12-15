'use client';
import { Button, Form, FormSubmitButton } from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useEffect, useReducer } from 'react';
import { Alert } from '@/components/ds/Alert';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { AlertTriangle, LogIn } from '@/components/icons';
import { magicLinkMessages } from '@/components/messages';
import { setClientAuthToken } from '@/lib/client';
import { TOKEN_TTL_MINUTES } from '@/lib/magic-link/ttl';
import { consumeReturnUrl } from '@/lib/return-url';
import { setUser } from '@/store/app';
import { AuthHeader, AuthStack } from '../AuthLayout';
import { LoginPageWrapper } from '../LoginPage';
import {
  completeSignIn,
  initialMagicLinkState,
  magicLinkReducer,
  readVerifyResponse,
  takeTokenFromUrl,
} from '../magic-link-flow';

// Página do link do e-mail (UMI-4.5). O token sai da URL assim que a página abre e só é gasto no
// POST do botão "Entrar": abrir o link (pré-visualização do cliente de e-mail, antivírus) não o gasta.
export function MagicLinkPage() {
  const { t, labels, messages } = useMessages();
  const router = useRouter();
  const { mutateAsync } = useUpdateQuery('/auth/magic-link/verify');
  const [state, dispatch] = useReducer(magicLinkReducer, initialMagicLinkState);

  // Fora do LoginPageWrapper, para limpar a URL antes mesmo da consulta do usuário logado.
  useEffect(() => {
    dispatch({ type: 'token', token: takeTokenFromUrl(window) });
  }, []);

  const handleSubmit = async () => {
    if (!state.token || (state.status !== 'ready' && state.status !== 'error')) {
      return;
    }

    dispatch({ type: 'submit' });

    try {
      const result = readVerifyResponse(await mutateAsync({ token: state.token }));

      completeSignIn(result, {
        push: router.push,
        setAuthToken: setClientAuthToken,
        setUser,
        consumeReturnUrl,
        storage: sessionStorage,
      });
    } catch (error) {
      dispatch({ type: 'failure', error });
    }
  };

  return (
    <LoginPageWrapper>
      {state.status === 'invalid' ? (
        <AuthStack>
          <AuthHeader
            focusOnMount
            icon={<AlertTriangle />}
            title={t(magicLinkMessages.invalidTitle)}
            description={t(magicLinkMessages.invalidDescription, { minutes: TOKEN_TTL_MINUTES })}
          />
          <Button variant="primary" onPress={() => router.push('/login')}>
            {t(magicLinkMessages.requestNewLink)}
          </Button>
        </AuthStack>
      ) : (
        <AuthStack>
          <AuthHeader
            icon={<LogIn />}
            title={t(magicLinkMessages.signInTitle)}
            description={t(magicLinkMessages.signInDescription)}
          />
          {state.status === 'error' && (
            <Alert variant="error" role="alert" title={t(messages.error)} />
          )}
          <Form onSubmit={handleSubmit}>
            <FormSubmitButton
              data-test="button-submit"
              variant="primary"
              isDisabled={state.status !== 'ready' && state.status !== 'error'}
              isLoading={state.status === 'sending'}
            >
              {t(labels.login)}
            </FormSubmitButton>
          </Form>
        </AuthStack>
      )}
    </LoginPageWrapper>
  );
}
