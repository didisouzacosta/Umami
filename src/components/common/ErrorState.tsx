import { Button, cn, Icon } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { AlertTriangle, RefreshCw } from '@/components/icons';
import styles from './ErrorState.module.css';

/**
 * Erro no lugar do conteúdo (L5.3): ícone de alerta, "Ocorreu um erro.", a orientação padrão, o código
 * quando existir e "Tentar de novo". Nunca mostra a mensagem nem a pilha do erro.
 */
export function ErrorState({
  code,
  onRetry,
  fill,
  heading: Heading = 'h1',
}: {
  code?: string;
  onRetry?: () => void;
  /** `page`: no lugar de uma página, ocupa a janela abaixo da barra. `screen`: a janela toda. */
  fill?: 'page' | 'screen';
  /** `h2` quando a página já tem o seu h1 (o cabeçalho fica fora do PageBody). */
  heading?: 'h1' | 'h2';
}) {
  const { t, labels, messages } = useMessages();

  return (
    <div role="alert" className={cn(styles.state, fill && styles[fill])}>
      <div className={styles.icon}>
        <Icon size="md">
          <AlertTriangle />
        </Icon>
      </div>
      <div className={styles.text}>
        <Heading className={styles.title}>{t(messages.error)}</Heading>
        <p className={styles.guidance}>{t(messages.errorGuidance)}</p>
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
