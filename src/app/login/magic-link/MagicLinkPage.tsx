'use client';
import {
  Button,
  Column,
  Form,
  FormButtons,
  FormSubmitButton,
  Heading,
  Text,
} from '@umami/react-zen';
import { useRouter } from 'next/navigation';
import { useEffect, useReducer } from 'react';
import { useMessages, useUpdateQuery } from '@/components/hooks';
import { magicLinkMessages } from '@/components/messages';
import { setClientAuthToken } from '@/lib/client';
import { TOKEN_TTL_MINUTES } from '@/lib/magic-link/ttl';
import { consumeReturnUrl } from '@/lib/return-url';
import { setUser } from '@/store/app';
import { LOGIN_CONTENT_WIDTH, LoginHeader } from '../LoginHeader';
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
      <Column justifyContent="center" alignItems="center" gap="6">
        <LoginHeader />
        {state.status === 'invalid' ? (
          <Column gap="4" style={{ width: LOGIN_CONTENT_WIDTH }}>
            <Heading size="xl">{t(magicLinkMessages.invalidTitle)}</Heading>
            <Text>{t(magicLinkMessages.invalidDescription, { minutes: TOKEN_TTL_MINUTES })}</Text>
            <Button variant="primary" onPress={() => router.push('/login')}>
              {t(magicLinkMessages.requestNewLink)}
            </Button>
          </Column>
        ) : (
          <Column gap="4" style={{ width: LOGIN_CONTENT_WIDTH }}>
            <Heading size="xl">{t(magicLinkMessages.signInTitle)}</Heading>
            <Text>{t(magicLinkMessages.signInDescription)}</Text>
            <Form
              onSubmit={handleSubmit}
              error={state.status === 'error' ? t(messages.error) : undefined}
            >
              <FormButtons>
                <FormSubmitButton
                  data-test="button-submit"
                  variant="primary"
                  style={{ flex: 1 }}
                  isDisabled={state.status !== 'ready' && state.status !== 'error'}
                  isLoading={state.status === 'sending'}
                >
                  {t(labels.login)}
                </FormSubmitButton>
              </FormButtons>
            </Form>
          </Column>
        )}
      </Column>
    </LoginPageWrapper>
  );
}
