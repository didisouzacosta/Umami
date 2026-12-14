import {
  Button,
  Form,
  FormField,
  LoadingButton,
  ModalDescription,
  TextField,
} from '@umami/react-zen';
import { createContext, type ReactNode, useContext, useState } from 'react';
import { useMessages } from '@/components/hooks/useMessages';
import { AlertTriangle } from '@/components/icons';
import { canConfirm, getConfirmLabel } from '@/lib/confirmation';
import styles from './Confirmation.module.css';
import { Modal, ModalFooter, type ModalProps, useModalSending } from './Modal';
import { ProgressBar } from './ProgressBar';

/** Diz ao `ConfirmationForm` se o botão é o de perigo. */
export const DangerContext = createContext(false);

/** O título, com o ícone da destrutiva em cima. Use o `Confirmation`. */
export function ConfirmationTitle({
  isDanger,
  children,
}: {
  isDanger?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      {isDanger && (
        <span className={styles.icon} aria-hidden="true">
          <AlertTriangle size={16} />
        </span>
      )}
      {children}
    </>
  );
}

export interface ConfirmationProps
  extends Pick<ModalProps, 'title' | 'trigger' | 'isOpen' | 'onOpenChange' | 'children'> {
  /** Apaga ou encerra algo: ícone de aviso e botão de perigo. */
  isDanger?: boolean;
}

/**
 * Modal de confirmação: tamanho P, sem ×. Esc, Cancelar e clique fora fecham, menos enquanto envia.
 * Dentro dele vai um `ConfirmationForm`.
 */
export function Confirmation({ title, isDanger = false, children, ...props }: ConfirmationProps) {
  return (
    <Modal
      {...props}
      size="P"
      isConfirmation
      title={<ConfirmationTitle isDanger={isDanger}>{title}</ConfirmationTitle>}
    >
      {modal => (
        <DangerContext.Provider value={isDanger}>
          {typeof children === 'function' ? children(modal) : children}
        </DangerContext.Provider>
      )}
    </Modal>
  );
}

export interface ConfirmationFormProps {
  message?: ReactNode;
  /** Palavra que a pessoa digita para liberar o botão. */
  confirmationValue?: string;
  /** Rótulo do campo da palavra. */
  fieldLabel?: string;
  buttonLabel?: ReactNode;
  /** Rótulo enquanto envia (Excluindo). Sem ele, fica o `buttonLabel`. */
  loadingLabel?: ReactNode;
  isLoading?: boolean;
  error?: string | Error;
  onConfirm?: () => void | Promise<void>;
  onClose?: () => void;
}

/** O conteúdo do `Confirmation`. */
export function ConfirmationForm({
  message,
  confirmationValue,
  fieldLabel,
  buttonLabel,
  loadingLabel,
  isLoading = false,
  error,
  onConfirm,
  onClose,
}: ConfirmationFormProps) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const isDanger = useContext(DangerContext);
  // Quem chama guarda o erro: ao abrir de novo, o da vez anterior não aparece.
  const [hasTried, setHasTried] = useState(false);
  const errorMessage = hasTried && !isLoading ? getErrorMessage(error) : undefined;
  const isTyped = confirmationValue !== undefined;

  useModalSending(isLoading);

  const handleSubmit = async ({ confirm }: { confirm?: string }) => {
    if (!canConfirm({ confirmationValue, typed: confirm, isSending: isLoading })) {
      return;
    }
    setHasTried(true);
    try {
      await onConfirm?.();
    } catch {
      // A falha volta por `error`.
    }
  };

  return (
    <Form onSubmit={handleSubmit} error={errorMessage} className={styles.form}>
      {({ watch }) => (
        <>
          <ModalDescription render={<p className={styles.message} />}>
            {message ??
              (isTyped && t(messages.actionConfirmation, { confirmation: confirmationValue }))}
          </ModalDescription>
          {isTyped && (
            <FormField
              name="confirm"
              label={fieldLabel ?? t(labels.confirm)}
              className={styles.field}
            >
              <TextField autoComplete="off" isDisabled={isLoading} />
            </FormField>
          )}
          <ModalFooter>
            {isLoading && <ProgressBar thin label={t(labels.loading)} className={styles.sending} />}
            <Button variant="outline" onPress={onClose} isDisabled={isLoading}>
              {t(labels.cancel)}
            </Button>
            <LoadingButton
              type="submit"
              data-test="button-confirm"
              variant={isDanger ? 'danger' : 'primary'}
              isLoading={isLoading}
              isDisabled={!isLoading && !canConfirm({ confirmationValue, typed: watch('confirm') })}
            >
              {getConfirmLabel({
                label: buttonLabel ?? t(labels.ok),
                sendingLabel: loadingLabel,
                retryLabel: t(labels.tryAgain),
                isSending: isLoading,
                hasError: !!errorMessage,
              })}
            </LoadingButton>
          </ModalFooter>
        </>
      )}
    </Form>
  );
}
