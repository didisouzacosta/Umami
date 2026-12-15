import {
  Button,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  LoadingButton,
  TextField,
} from '@umami/react-zen';
import { useState } from 'react';
import { Alert } from '@/components/ds/Alert';
import { useLocale, useMessages, useUpdateQuery } from '@/components/hooks';
import { Mail } from '@/components/icons';
import { magicLinkMessages } from '@/components/messages';
import { TOKEN_TTL_MINUTES } from '@/lib/magic-link/ttl';
import { AuthActions, AuthHeader, AuthNote, AuthStack } from './AuthLayout';
import { buildMagicLinkRequest } from './magic-link-flow';

// Pede o Magic Link (UMI-4.5). A API responde sempre 200, exista a conta ou não, então a tela
// "Confira seu e-mail" é a mesma para todos. Visual da L6.1 (E2.1.2).
export function LoginForm() {
  const { t, labels, messages } = useMessages();
  const { locale } = useLocale();
  const { mutateAsync, error, isPending, reset } = useUpdateQuery('/auth/magic-link');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const send = async (value: string) => {
    try {
      await mutateAsync(buildMagicLinkRequest(value, locale));
      setEmail(value.trim());
      setSent(true);
    } catch {
      // O erro fica no estado da mutação e aparece acima do campo, com o e-mail preenchido.
      setEmail(value);
      setSent(false);
    }
  };

  const handleUseAnotherEmail = () => {
    reset();
    setEmail('');
    setSent(false);
  };

  if (sent) {
    return (
      <AuthStack>
        <AuthHeader
          focusOnMount
          icon={<Mail />}
          title={t(magicLinkMessages.checkEmailTitle)}
          description={t(magicLinkMessages.checkEmailDescription, { email })}
        />
        <AuthNote>{t(magicLinkMessages.linkExpiry, { minutes: TOKEN_TTL_MINUTES })}</AuthNote>
        <AuthActions>
          <LoadingButton variant="outline" isLoading={isPending} onPress={() => send(email)}>
            {t(magicLinkMessages.sendAgain)}
          </LoadingButton>
          <Button variant="quiet" onPress={handleUseAnotherEmail}>
            {t(magicLinkMessages.useAnotherEmail)}
          </Button>
        </AuthActions>
      </AuthStack>
    );
  }

  return (
    <AuthStack>
      <AuthHeader title={t(magicLinkMessages.signInTitle)} />
      {error && <Alert variant="error" role="alert" title={t(messages.error)} />}
      <Form
        key={email}
        onSubmit={(data: { email: string }) => send(data.email)}
        defaultValues={{ email }}
      >
        <FormField
          label={t(labels.email)}
          data-test="input-email"
          name="email"
          rules={{ required: t(labels.required) }}
        >
          <TextField type="email" autoComplete="email" autoFocus />
        </FormField>
        <FormButtons>
          <FormSubmitButton data-test="button-submit" variant="primary" style={{ flex: 1 }}>
            {t(magicLinkMessages.sendLink)}
          </FormSubmitButton>
        </FormButtons>
      </Form>
    </AuthStack>
  );
}
