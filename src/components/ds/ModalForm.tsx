import { Button, Form, FormSubmitButton, Row } from '@umami/react-zen';
import { type ComponentProps, type ReactNode, type Ref, useEffect, useRef, useState } from 'react';
import { useMessages } from '@/components/hooks/useMessages';
import { getModalFormButtons } from '@/lib/modal-form';
import { ModalFooter, useModalSending } from './Modal';
import styles from './ModalForm.module.css';

type FormProps = ComponentProps<typeof Form>;
type FormApi = Parameters<Extract<FormProps['children'], (...args: any[]) => ReactNode>>[0];

/** Trava de uma vez tudo o que está dentro. O `inert` pega o que não é um controle nativo. */
export function ModalFormFields({
  isSending,
  children,
}: {
  isSending?: boolean;
  children?: ReactNode;
}) {
  return (
    <fieldset className={styles.fields} disabled={isSending} inert={isSending}>
      {children}
    </fieldset>
  );
}

export interface ModalFormButtonsProps {
  isSending?: boolean;
  hasError?: boolean;
  isBlocked?: boolean;
  submitLabel?: string;
  submitRef?: Ref<HTMLButtonElement>;
  onClose?: () => void;
}

/** Cancelar e o botão principal, que precisa estar dentro do `Form`. */
export function ModalFormButtons({ onClose, submitRef, ...state }: ModalFormButtonsProps) {
  const { t, labels } = useMessages();
  const { submitLabel, isLoading, isSubmitDisabled, isCancelDisabled } = getModalFormButtons(
    state,
    { save: t(labels.save), saving: t(labels.saving), tryAgain: t(labels.tryAgain) },
  );

  return (
    <>
      {onClose && (
        <Button isDisabled={isCancelDisabled} onPress={onClose}>
          {t(labels.cancel)}
        </Button>
      )}
      <FormSubmitButton
        ref={submitRef}
        data-test="button-submit"
        isLoading={isLoading}
        isDisabled={isSubmitDisabled}
      >
        {submitLabel}
      </FormSubmitButton>
    </>
  );
}

export interface ModalFormProps extends Omit<FormProps, 'onSubmit' | 'error'> {
  /** O envio dura até a promessa acabar. Quem fecha o modal no sucesso é ele. */
  onSubmit: (data: any) => void | Promise<void>;
  /** Mensagem do último envio que falhou. */
  error?: string;
  onClose?: () => void;
  /** Botão que não é o de salvar (Entrar, Transferir): mantém o rótulo enquanto envia. */
  submitLabel?: string;
  isSubmitDisabled?: boolean | ((form: FormApi) => boolean);
}

/**
 * Formulário em modal: campos, rodapé fixo e os estados enviando e erro. Fora do `Modal` (quadro,
 * link e pixel em página, filtros salvos), o formulário fica como era, com os botões no fim.
 */
export function ModalForm({
  onSubmit,
  error,
  onClose,
  submitLabel,
  isSubmitDisabled,
  children,
  ...props
}: ModalFormProps) {
  const { t, labels } = useMessages();
  const [isSending, setSending] = useState(false);
  const submitRef = useRef<HTMLButtonElement>(null);
  const isInModal = useModalSending(isSending);

  // Travar os campos tira o foco do modal: se o envio falha, ele volta no "Tentar de novo".
  useEffect(() => {
    if (error && !isSending) {
      submitRef.current?.focus();
    }
  }, [error, isSending]);

  // Começa depois da validação e vai até o fim do `onSubmit`, com o que ele faz após a resposta.
  const handleSubmit = async (data: any) => {
    setSending(true);
    try {
      await onSubmit(data);
    } finally {
      setSending(false);
    }
  };

  return (
    <Form {...props} onSubmit={handleSubmit} error={error}>
      {form => {
        const content = typeof children === 'function' ? children(form) : children;
        const isBlocked =
          typeof isSubmitDisabled === 'function' ? isSubmitDisabled(form) : isSubmitDisabled;

        if (!isInModal) {
          return (
            <>
              {content}
              <Row justifyContent="flex-end" paddingTop="3" gap="3">
                {onClose && (
                  <Button isDisabled={isSending} onPress={onClose}>
                    {t(labels.cancel)}
                  </Button>
                )}
                <FormSubmitButton data-test="button-submit" isDisabled={isSending || isBlocked}>
                  {submitLabel ?? t(labels.save)}
                </FormSubmitButton>
              </Row>
            </>
          );
        }

        return (
          <>
            <ModalFormFields isSending={isSending}>{content}</ModalFormFields>
            <ModalFooter>
              <ModalFormButtons
                isSending={isSending}
                hasError={!!error}
                isBlocked={isBlocked}
                submitLabel={submitLabel}
                submitRef={submitRef}
                onClose={onClose}
              />
            </ModalFooter>
          </>
        );
      }}
    </Form>
  );
}
