import {
  Button,
  Column,
  Form,
  FormButtons,
  FormField,
  FormSubmitButton,
  Heading,
  LoadingButton,
  Text,
  TextField,
} from '@umami/react-zen';
import { useState } from 'react';
import { useLocale, useMessages, useUpdateQuery } from '@/components/hooks';
import { magicLinkMessages } from '@/components/messages';
import { TOKEN_TTL_MINUTES } from '@/lib/magic-link/ttl';
import { LOGIN_CONTENT_WIDTH, LoginHeader } from './LoginHeader';
import { buildMagicLinkRequest } from './magic-link-flow';

// Pede o Magic Link (UMI-4.5). A API responde sempre 200, exista a conta ou não, então a tela
// "Confira seu e-mail" é a mesma para todos.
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
      // O erro fica no estado da mutação e aparece no formulário, com o e-mail preenchido.
      setEmail(value);
      setSent(false);
    }
  };

  const handleUseAnotherEmail = () => {
    reset();
    setEmail('');
    setSent(false);
  };

  return (
    <Column justifyContent="center" alignItems="center" gap="6">
      <LoginHeader />
      {sent ? (
        <Column gap="4" style={{ width: LOGIN_CONTENT_WIDTH }}>
          <Heading size="xl">{t(magicLinkMessages.checkEmailTitle)}</Heading>
          <Text>{t(magicLinkMessages.checkEmailDescription, { email })}</Text>
          <Text color="muted">
            {t(magicLinkMessages.linkExpiry, { minutes: TOKEN_TTL_MINUTES })}
          </Text>
          <LoadingButton variant="outline" isLoading={isPending} onPress={() => send(email)}>
            {t(magicLinkMessages.sendAgain)}
          </LoadingButton>
          <Button variant="quiet" onPress={handleUseAnotherEmail}>
            {t(magicLinkMessages.useAnotherEmail)}
          </Button>
        </Column>
      ) : (
        <Form
          key={email}
          onSubmit={(data: { email: string }) => send(data.email)}
          error={error ? t(messages.error) : undefined}
          defaultValues={{ email }}
          style={{ width: LOGIN_CONTENT_WIDTH }}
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
      )}
    </Column>
  );
}
