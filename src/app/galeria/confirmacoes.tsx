import { Button, ModalTitle } from '@umami/react-zen';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { ControlledDialog } from '@/components/common/ControlledDialog';
import {
  Confirmation,
  ConfirmationForm,
  type ConfirmationFormProps,
  ConfirmationTitle,
  DangerContext,
} from '@/components/ds/Confirmation';
import { ModalPanel } from '@/components/ds/Modal';
import type { ModalShape } from '@/lib/modal';
import styles from './galeria.module.css';

// A confirmação parada, fora de um modal aberto, para ficar lado a lado como nos quadros. O
// `ControlledDialog` fechado só dá o contexto que o título e a descrição pedem.
function Moldura({
  title,
  isDanger = true,
  shape,
  isSending,
  children,
}: {
  title: string;
  isDanger?: boolean;
  shape?: ModalShape;
  isSending?: boolean;
  children: ReactNode;
}) {
  return (
    <ControlledDialog>
      <ModalPanel
        heading={
          <ModalTitle render={<h2 />}>
            <ConfirmationTitle isDanger={isDanger}>{title}</ConfirmationTitle>
          </ModalTitle>
        }
        shape={shape}
        isSending={isSending}
        isConfirmation
      >
        <DangerContext.Provider value={isDanger}>{children}</DangerContext.Provider>
      </ModalPanel>
    </ControlledDialog>
  );
}

const EXCLUIR: ConfirmationFormProps = {
  message: 'Todos os dados de Blog pessoal serão apagados. Isso não pode ser desfeito.',
  buttonLabel: 'Excluir',
  loadingLabel: 'Excluindo',
};

/** Digita a palavra pela metade, como no quadro. */
function Digitado({ text, children }: { text: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const input = ref.current?.querySelector('input');
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (input) {
      setValue?.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, [text]);

  return (
    <div ref={ref} className={styles.modalP}>
      {children}
    </div>
  );
}

export function ConfirmacaoSection() {
  return (
    <div className={styles.modals}>
      <div className={styles.modalP}>
        <Moldura title="Transferir o site?" isDanger={false}>
          <ConfirmationForm
            message="Blog pessoal passa para o time Marketing, com todos os dados."
            buttonLabel="Transferir"
          />
        </Moldura>
      </div>
      <div className={styles.modalP}>
        <Moldura title="Excluir o site?">
          <ConfirmationForm {...EXCLUIR} />
        </Moldura>
      </div>
      <Digitado text="Market">
        <Moldura title="Excluir o time?">
          <ConfirmationForm
            {...EXCLUIR}
            message="Os sites e os membros saem do time Marketing. Isso não pode ser desfeito."
            confirmationValue="Marketing"
            fieldLabel="Digite Marketing para confirmar"
          />
        </Moldura>
      </Digitado>
    </div>
  );
}

export function ConfirmacaoEnviandoSection() {
  return (
    <div className={styles.modalP}>
      <Moldura title="Excluir o site?" isSending>
        <ConfirmationForm {...EXCLUIR} isLoading />
      </Moldura>
    </div>
  );
}

const PainelDeConfirmacao = () => (
  <Moldura title="Excluir o site?" shape="sheet">
    <ConfirmationForm {...EXCLUIR} />
  </Moldura>
);

export function ConfirmacaoNoCelularSection() {
  return (
    <div className={styles.modalPhone}>
      <PainelDeConfirmacao />
    </div>
  );
}

export function ConfirmacaoNaTelaSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalScreen} ${styles.modalOver}`}>
      <PainelDeConfirmacao />
    </div>
  );
}

const longo = 'nome-muito-comprido-sem-nenhum-espaco-'.repeat(4);

// Para experimentar: abrem de verdade. A primeira tentativa falha e a segunda dá certo.
function Exemplo({
  label,
  isDanger,
  ...props
}: Omit<ConfirmationFormProps, 'isLoading' | 'error' | 'onConfirm' | 'onClose'> & {
  label: string;
  isDanger?: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  const handleConfirm = async (close: () => void) => {
    setError(undefined);
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsLoading(false);
    if (error) {
      close();
    } else {
      setError('Não foi possível concluir.');
    }
  };

  return (
    <Confirmation title={label} isDanger={isDanger} trigger={<Button>{label}</Button>}>
      {({ close }) => (
        <ConfirmationForm
          {...props}
          isLoading={isLoading}
          error={error}
          onConfirm={() => handleConfirm(close)}
          onClose={close}
        />
      )}
    </Confirmation>
  );
}

export function ConfirmacaoAbertaSection() {
  return (
    <div className={styles.modals}>
      <Exemplo label="Padrão" message="Você sai do time Marketing." buttonLabel="Sair" />
      <Exemplo label="Destrutiva" isDanger {...EXCLUIR} />
      <Exemplo
        label="Digitar"
        isDanger
        {...EXCLUIR}
        message={undefined}
        confirmationValue="DELETE"
      />
      <Exemplo label="Nome longo" isDanger {...EXCLUIR} message={`Excluir ${longo}?`} />
    </div>
  );
}
