import { Button, cn, Icon } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { AlertTriangle, RefreshCw } from '@/components/icons';
import styles from './ErrorState.module.css';

/**
 * Erro no lugar do conteúdo (L5.3): ícone de alerta, "Ocorreu um erro.", o código quando existir e
 * "Tentar de novo" quando há o que tentar. Nunca mostra a mensagem nem a pilha do erro.
 */
export function ErrorState({
  code,
  onRetry,
  page,
}: {
  code?: string;
  onRetry?: () => void;
  /** No lugar de uma página inteira: ocupa a janela abaixo da barra. */
  page?: boolean;
}) {
  const { t, labels, messages } = useMessages();

  return (
    <div role="alert" className={cn(styles.state, page && styles.page)}>
      <div className={styles.icon}>
        <Icon size="md">
          <AlertTriangle />
        </Icon>
      </div>
      <div className={styles.text}>
        <h1 className={styles.title}>{t(messages.error)}</h1>
        {code && <p className={styles.code}>{t(messages.errorCode, { code })}</p>}
      </div>
      {onRetry && (
        <Button variant="primary" onPress={onRetry}>
          <Icon>
            <RefreshCw />
          </Icon>
          {t(labels.tryAgain)}
        </Button>
      )}
    </div>
  );
}
