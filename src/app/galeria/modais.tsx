import {
  Button,
  Checkbox,
  Form,
  FormField,
  LoadingButton,
  TextField,
  useToast,
} from '@umami/react-zen';
import { type ReactNode, useState } from 'react';
import { Alert } from '@/components/ds/Alert';
import {
  Modal,
  ModalCloseButton,
  ModalFooter,
  ModalPanel,
  type ModalPanelProps,
  type ModalProps,
} from '@/components/ds/Modal';
import { ModalForm, ModalFormButtons, ModalFormFields } from '@/components/ds/ModalForm';
import { ProgressBar } from '@/components/ds/ProgressBar';
import styles from './galeria.module.css';

// A moldura parada, fora de um modal aberto, para ficar lado a lado como nos quadros.
function Moldura({
  title,
  closeDisabled,
  ...props
}: Omit<ModalPanelProps, 'heading' | 'closeButton'> & { title: string; closeDisabled?: boolean }) {
  return (
    <ModalPanel
      heading={<h2>{title}</h2>}
      closeButton={<ModalCloseButton isDisabled={props.isSending || closeDisabled} />}
      {...props}
    />
  );
}

function Conteudo({ height, children }: { height: number; children?: ReactNode }) {
  return (
    <div className={styles.modalContent} style={{ height: `calc(var(--spacing) * ${height / 4})` }}>
      {children}
    </div>
  );
}

const Botoes = ({ cancelar = 'Cancelar', salvar = 'Salvar' }) => (
  <ModalFooter>
    <Button variant="outline">{cancelar}</Button>
    <Button variant="primary">{salvar}</Button>
  </ModalFooter>
);

const TAMANHOS = [
  { className: styles.modalP, text: 'Conteúdo · P 400' },
  { className: styles.modalM, text: 'Conteúdo · M 600' },
  { className: styles.modalG, text: 'Conteúdo · G 800' },
];

export function ModalSection() {
  return (
    <div className={styles.modals}>
      {TAMANHOS.map(({ className, text }) => (
        <div key={text} className={className}>
          <Moldura title="Editar site">
            <Conteudo height={96}>{text}</Conteudo>
            <Botoes />
          </Moldura>
        </div>
      ))}
      <div className={styles.modalFull}>
        <Moldura title="Sessão de visitante">
          <Conteudo height={320}>
            Conteúdo · tela cheia, até 1320 (sessão, visão expandida), sem rodapé
          </Conteudo>
        </Moldura>
      </div>
    </div>
  );
}

export function ModalNoFundoSection() {
  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modalM}>
        <Moldura title="Adicionar site">
          <Conteudo height={96}>Conteúdo · M 600</Conteudo>
          <Botoes />
        </Moldura>
      </div>
    </div>
  );
}

export function BarraDeProgressoSection() {
  return (
    <div className={styles.progressBars}>
      <ProgressBar label="Com andamento" value={62} />
      <ProgressBar label="Sem andamento" />
    </div>
  );
}

function FormularioDeSite({ isSending, hasError }: { isSending?: boolean; hasError?: boolean }) {
  return (
    <Form defaultValues={{ name: 'Blog pessoal', domain: 'blog.exemplo.com.br' }}>
      {hasError && (
        <Alert
          variant="error"
          title="Não foi possível salvar"
          description="Verifique a conexão e tente de novo."
        />
      )}
      <ModalFormFields isSending={isSending}>
        <FormField name="name" label="Nome">
          <TextField />
        </FormField>
        <FormField name="domain" label="Domínio">
          <TextField />
        </FormField>
      </ModalFormFields>
      <ModalFooter>
        <ModalFormButtons isSending={isSending} hasError={hasError} onClose={() => {}} />
      </ModalFooter>
    </Form>
  );
}

export function ModalEnviandoSection() {
  return (
    <div className={styles.modals}>
      <div className={styles.modalP}>
        <Moldura title="Adicionar site">
          <FormularioDeSite />
        </Moldura>
      </div>
      <div className={styles.modalP}>
        <Moldura title="Adicionar site" isSending>
          <FormularioDeSite isSending />
        </Moldura>
      </div>
    </div>
  );
}

export function ModalErroSection() {
  return (
    <div className={styles.modalP}>
      <Moldura title="Adicionar site">
        <FormularioDeSite hasError />
      </Moldura>
    </div>
  );
}

export function ModalComProgressoSection() {
  return (
    <div className={styles.modalP}>
      <Moldura title="Exportar dados" closeDisabled>
        <div className={styles.progressBody}>
          <p>Gerando o arquivo de Blog pessoal. Pode levar alguns minutos.</p>
          <ProgressBar label="Exportação" value={42} />
          <div>
            <span>Etapa 2 de 3 · eventos</span>
            <span data-numeric>62%</span>
          </div>
        </div>
        <ModalFooter>
          <Button variant="outline" isDisabled>
            Cancelar
          </Button>
          <LoadingButton variant="primary" isLoading>
            Exportando
          </LoadingButton>
        </ModalFooter>
      </Moldura>
    </div>
  );
}

const PainelInferior = () => (
  <Moldura title="Adicionar site" shape="sheet">
    <Conteudo height={160}>Conteúdo</Conteudo>
    <Botoes />
  </Moldura>
);

export function PainelInferiorSection() {
  return (
    <div className={styles.modalPhone}>
      <PainelInferior />
    </div>
  );
}

export function PainelInferiorNaTelaSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalScreen} ${styles.modalOver}`}>
      <PainelInferior />
    </div>
  );
}

export function ModalTelaCheiaSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalScreen}`}>
      <Moldura title="Filtros" shape="fullscreen">
        <Conteudo height={438}>Conteúdo · G e tela cheia</Conteudo>
        <Botoes cancelar="Limpar" salvar="Aplicar" />
      </Moldura>
    </div>
  );
}

const ExcluirRejeicao = () => <Checkbox>Excluir rejeição</Checkbox>;

const BotoesDoFiltro = () => (
  <ModalFooter start={<Button variant="quiet">Redefinir</Button>}>
    <Button variant="outline">Cancelar</Button>
    <Button variant="primary">Aplicar</Button>
  </ModalFooter>
);

// Opções para a E0.6 (L4.2). O conteúdo é dela: aqui contam só o cabeçalho e o rodapé.
export function ModalCabecalhoSection() {
  return (
    <div className={`${styles.modalG} ${styles.modalTop}`}>
      <Moldura title="Filtros" headerAction={<ExcluirRejeicao />} />
    </div>
  );
}

export function ModalRodapeSection() {
  return (
    <div className={`${styles.modalG} ${styles.modalBottom}`}>
      <Moldura title="Filtros">
        <BotoesDoFiltro />
      </Moldura>
    </div>
  );
}

export function ModalCompactoCabecalhoSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalTop}`}>
      <Moldura title="Filtros" shape="fullscreen" isCompact headerAction={<ExcluirRejeicao />} />
    </div>
  );
}

export function ModalCompactoRodapeSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalBottom}`}>
      <Moldura title="Filtros" shape="fullscreen" isCompact>
        <BotoesDoFiltro />
      </Moldura>
    </div>
  );
}

export function ModalCompactoRodapeInteiroSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.modalBottom}`}>
      <Moldura title="Período personalizado" shape="fullscreen" isCompact>
        <Botoes salvar="Aplicar" />
      </Moldura>
    </div>
  );
}

// Para experimentar: abrem de verdade, com o foco, o Esc e a forma de cada largura de tela.
const EXEMPLOS: { label: string; props?: Partial<ModalProps>; lines?: number }[] = [
  { label: 'P', props: { size: 'P' } },
  { label: 'M', props: { size: 'M' } },
  { label: 'G com rolagem', props: { size: 'G' }, lines: 30 },
  { label: 'Tela cheia', props: { size: 'full' } },
  { label: 'M, tela cheia no celular', props: { size: 'M', fillPhone: true }, lines: 30 },
  { label: 'Obrigatório', props: { size: 'M', isRequired: true } },
];

// O primeiro envio falha e o segundo dá certo.
function ModalEnviando() {
  const [error, setError] = useState<string>();
  const { toast } = useToast();

  return (
    <Modal title="Adicionar site" size="P" trigger={<Button>Enviando</Button>}>
      {({ close }) => (
        <ModalForm
          error={error}
          onClose={close}
          onSubmit={async () => {
            setError(undefined);
            await new Promise(resolve => setTimeout(resolve, 2000));
            if (!error) {
              setError('Ocorreu um erro.');
              return;
            }
            toast('Salvo com sucesso.');
            close();
          }}
        >
          <FormField name="name" label="Nome" rules={{ required: 'Obrigatório' }}>
            <TextField />
          </FormField>
          <FormField name="active">
            <Checkbox>Ativo</Checkbox>
          </FormField>
        </ModalForm>
      )}
    </Modal>
  );
}

export function ModalAbertoSection() {
  return (
    <div className={styles.modals}>
      {EXEMPLOS.map(({ label, props, lines = 1 }) => (
        <Modal key={label} title={label} trigger={<Button>{label}</Button>} {...props}>
          {({ close }) => (
            <>
              <TextField aria-label="Nome" />
              {Array.from({ length: lines }, (_, index) => (
                <p key={index}>Linha {index + 1} do conteúdo.</p>
              ))}
              <ModalFooter>
                <Button variant="outline" onPress={close}>
                  Fechar
                </Button>
                <Modal title="Excluir?" size="P" trigger={<Button>Abrir outro</Button>}>
                  {({ close: closeInner }) => (
                    <ModalFooter>
                      <Button variant="danger" onPress={closeInner}>
                        Excluir
                      </Button>
                    </ModalFooter>
                  )}
                </Modal>
              </ModalFooter>
            </>
          )}
        </Modal>
      ))}
      <ModalEnviando />
    </div>
  );
}
