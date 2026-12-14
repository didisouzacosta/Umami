import { Button, Column, Icon, Row, Text } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { AlertTriangle } from '@/components/icons';

export function ErrorMessage({ onRetry }: { onRetry?: () => void }) {
  const { t, labels, messages } = useMessages();

  const message = (
    <Row alignItems="center" justifyContent="center" gap>
      <Icon>
        <AlertTriangle />
      </Icon>
      <Text>{t(messages.error)}</Text>
    </Row>
  );

  if (!onRetry) {
    return message;
  }

  return (
    <Column role="alert" alignItems="center" justifyContent="center" gap="4" paddingY="8">
      {message}
      <Button variant="outline" onPress={onRetry}>
        {t(labels.tryAgain)}
      </Button>
    </Column>
  );
}
