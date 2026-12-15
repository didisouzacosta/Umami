import {
  Button,
  DialogTrigger,
  Icon,
  ModalClose,
  ModalTitle,
  Modal as ZenModal,
} from '@umami/react-zen';
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useMessages } from '@/components/hooks/useMessages';
import { useMobile } from '@/components/hooks/useMobile';
import { X } from '@/components/icons';
import {
  canCloseModal,
  getModalShape,
  getReturnTarget,
  type ModalShape,
  type ModalSize,
  shouldReturnFocus,
} from '@/lib/modal';
import styles from './Modal.module.css';
import { ProgressBar } from './ProgressBar';

const classNames = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

const SendingContext = createContext<((isSending: boolean) => void) | null>(null);

/**
 * Avisa o modal em volta que o formulário está enviando: a barra corre e ele não fecha. Fora de um
 * modal não faz nada, então serve para o formulário que também vive em página. Devolve se há um
 * modal em volta.
 */
export function useModalSending(isSending: boolean) {
  const setSending = useContext(SendingContext);

  useEffect(() => {
    if (!isSending) return;
    setSending?.(true);
    return () => setSending?.(false);
  }, [isSending, setSending]);

  return setSending !== null;
}

/** Guarda quem tinha o foco antes do modal e o devolve quando ele sai da tela. */
function ReturnFocus({ children }: { children: ReactNode }) {
  const previous = useRef<HTMLElement | null>(null);

  useEffect(
    () => () => {
      if (shouldReturnFocus(previous.current, document.activeElement)) {
        previous.current?.focus({ preventScroll: true });
      }
    },
    [],
  );

  return (
    <div
      style={{ display: 'contents' }}
      onFocus={({ relatedTarget, currentTarget }) => {
        if (!currentTarget.contains(relatedTarget)) {
          previous.current ??= getReturnTarget(relatedTarget as HTMLElement | null);
        }
      }}
    >
      {children}
    </div>
  );
}

export interface ModalPanelProps {
  /** O elemento do título, com o nome do modal para o leitor de tela. */
  heading: ReactNode;
  /** O botão ×. Sem ele, o modal é obrigatório. */
  closeButton?: ReactNode;
  /** Controle antes do ×; no celular, desce para a linha de baixo. */
  headerAction?: ReactNode;
  shape?: ModalShape;
  /** Tela cheia no celular por opção (L4.2): margem de 16 e cabeçalho sem divisória. */
  isCompact?: boolean;
  isSending?: boolean;
  /** Título em cima da descrição, sem linha de cabeçalho; a barra de envio fica no rodapé. */
  isConfirmation?: boolean;
  /** Título no centro, 16 acima do conteúdo e sem linha de cabeçalho (2FA exigido, L5.3). */
  isCentered?: boolean;
  /** Sem ×: o cabeçalho fica justo ao título (L5.3 e L11.1). */
  isRequired?: boolean;
  bodyClassName?: string;
  children?: ReactNode;
}

/** A moldura, sem abrir nada: cabeçalho, corpo que rola e barra de envio. Use o `Modal`. */
export function ModalPanel({
  heading,
  closeButton,
  headerAction,
  shape = 'center',
  isCompact,
  isSending,
  isConfirmation,
  isCentered,
  isRequired,
  bodyClassName,
  children,
}: ModalPanelProps) {
  const { t, labels } = useMessages();

  return (
    <div
      className={styles.panel}
      data-slot="modal-panel"
      data-shape={shape}
      data-compact={isCompact || undefined}
      data-confirmation={isConfirmation || undefined}
      data-centered={isCentered || undefined}
      data-required={isRequired || undefined}
      aria-busy={isSending || undefined}
    >
      {shape === 'sheet' && <span className={styles.handle} aria-hidden="true" />}
      <div className={styles.header}>
        <div className={styles.title}>{heading}</div>
        {headerAction && <div className={styles.headerAction}>{headerAction}</div>}
        {isSending && !isConfirmation && (
          <ProgressBar thin label={t(labels.loading)} className={styles.sending} />
        )}
      </div>
      <div className={classNames(styles.body, bodyClassName)} data-slot="modal-body">
        {children}
      </div>
      {/* Depois do corpo, para o foco ao abrir cair no primeiro campo. */}
      {closeButton && <div className={styles.close}>{closeButton}</div>}
    </div>
  );
}

/** O ×. Recebe do `ModalClose` o que fecha o modal. */
export function ModalCloseButton(props: Parameters<typeof Button>[0]) {
  const { t, labels } = useMessages();

  return (
    <Button {...props} variant="quiet" size="icon-sm" aria-label={t(labels.close)}>
      <Icon size="sm">
        <X />
      </Icon>
    </Button>
  );
}

/**
 * Rodapé preso embaixo, com os botões à direita (na largura toda no celular). Fica dentro do
 * conteúdo, inclusive no fim de um `Form`, para o botão de enviar continuar sendo do formulário.
 */
export function ModalFooter({
  start,
  children,
}: {
  /** Botão à esquerda (Redefinir). */
  start?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={styles.footer} data-slot="modal-footer">
      {start && <div className={styles.footerStart}>{start}</div>}
      {children}
    </div>
  );
}

export interface ModalProps {
  title: ReactNode;
  size?: ModalSize;
  /** Botão que abre o modal. Sem ele, quem usa controla por `isOpen`. */
  trigger?: ReactElement;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Enviando: barra na divisa do cabeçalho, e Esc, × e clique fora não fecham. */
  isSending?: boolean;
  /** Obrigatório: sem ×, e nem Esc nem clique fora fecham. */
  isRequired?: boolean;
  /** Só do `Confirmation`: sem × nem linha de cabeçalho, mas Esc e clique fora fecham. */
  isConfirmation?: boolean;
  /** Título no centro, sem linha de cabeçalho (2FA exigido, L5.3). */
  isCentered?: boolean;
  /** No celular, ocupa a tela em qualquer tamanho. */
  fillPhone?: boolean;
  headerAction?: ReactNode;
  bodyClassName?: string;
  children?: ReactNode | ((props: { close: () => void }) => ReactNode);
}

export function Modal({
  title,
  size = 'G',
  trigger,
  isOpen,
  onOpenChange,
  isSending = false,
  isRequired = false,
  isConfirmation = false,
  isCentered = false,
  fillPhone = false,
  headerAction,
  bodyClassName,
  children,
}: ModalProps) {
  const { isPhone } = useMobile();
  const [isOpenInside, setOpenInside] = useState(false);
  const [isSendingInside, setSendingInside] = useState(false);
  const open = isOpen ?? isOpenInside;
  const sending = isSending || isSendingInside;
  const shape = getModalShape(size, { isPhone, fillPhone });

  const changeOpen = (next: boolean) => {
    setOpenInside(next);
    onOpenChange?.(next);
  };

  // Esc, × e clique fora. O `close` do conteúdo não passa por aqui: no sucesso, o formulário
  // fecha o modal antes de o envio terminar.
  const handleOpenChange = (next: boolean) => {
    if (next || canCloseModal({ isSending: sending, isRequired })) {
      changeOpen(next);
    }
  };

  const content = (
    <ModalPanel
      heading={<ModalTitle render={<h2 />}>{title}</ModalTitle>}
      closeButton={
        !isRequired &&
        !isConfirmation && <ModalClose disabled={sending} render={<ModalCloseButton />} />
      }
      headerAction={headerAction}
      shape={shape}
      isCompact={fillPhone && shape === 'fullscreen'}
      isSending={sending}
      isConfirmation={isConfirmation}
      isCentered={isCentered}
      isRequired={isRequired}
      bodyClassName={bodyClassName}
    >
      {typeof children === 'function' ? children({ close: () => changeOpen(false) }) : children}
    </ModalPanel>
  );

  // Quem controla por dado (nota aberta, item da URL) o apaga ao fechar: enquanto o modal sai,
  // fica o que ele mostrava.
  const lastContent = useRef(content);
  if (open) {
    lastContent.current = content;
  }

  return (
    <DialogTrigger isOpen={open} onOpenChange={handleOpenChange}>
      {trigger ?? <button type="button" hidden />}
      <ZenModal
        placement={shape === 'center' ? 'center' : 'fullscreen'}
        className={classNames(styles.popup, styles[shape], shape === 'center' && styles[size])}
      >
        <SendingContext.Provider value={setSendingInside}>
          <ReturnFocus>{open ? content : lastContent.current}</ReturnFocus>
        </SendingContext.Provider>
      </ZenModal>
    </DialogTrigger>
  );
}
