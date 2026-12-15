import { Button, Row, Toast, useToast } from '@umami/react-zen';
import noticeStyles from '@/app/(main)/UpdateNotice.module.css';
import { Alert } from '@/components/ds/Alert';
import styles from './galeria.module.css';

const VERSION = {
  title: 'Nova versão disponível',
  description: 'O Umami 3.1.0 já pode ser instalado.',
};

export function AlertaSection() {
  return (
    <div className={styles.alerts}>
      <Alert {...VERSION} />
      <Alert
        variant="success"
        title="Chave de API criada"
        description="Copie a chave agora: ela não aparece de novo."
      />
      <Alert
        variant="warning"
        title="Este usuário não consegue entrar"
        description="Ele ainda não confirmou o e-mail."
      />
      <Alert
        variant="error"
        title="Não foi possível carregar a página"
        description="Tente de novo em alguns instantes."
      />
    </div>
  );
}

// No app, fixo no topo da tela: src/app/(main)/UpdateNotice.tsx.
export function AvisoDeAtualizacaoSection() {
  return (
    <div className={styles.notice}>
      <Alert
        {...VERSION}
        actions={
          <>
            <Button variant="outline" size="sm">
              Ver detalhes
            </Button>
            <Button variant="quiet" size="sm">
              Dispensar
            </Button>
          </>
        }
      />
    </div>
  );
}

export function ToastSection() {
  return (
    <div className={styles.toasts}>
      <Toast id="sucesso" message="Salvo" />
      <Toast id="erro" variant="error" message="Não foi possível salvar" />
    </div>
  );
}

// Sem quadro próprio: abre os toasts de verdade, para conferir a posição, o tempo e a pausa.
export function ToastNaTelaSection() {
  const { toast } = useToast();

  return (
    <Row gap="2" wrap="wrap">
      <Button onPress={() => toast('Salvo')}>Abrir sucesso</Button>
      <Button onPress={() => toast('Não foi possível salvar', { variant: 'error' })}>
        Abrir erro
      </Button>
      <Button
        onPress={() =>
          toast(
            'Não foi possível salvar as configurações do site porque o servidor demorou a responder',
            { variant: 'error' },
          )
        }
      >
        Abrir mensagem longa
      </Button>
    </Row>
  );
}

// L5.3 "Aviso de nova versão": no app, fixo a 16 do topo, centralizado, com a sombra de sobreposição.
export function AvisoDeVersaoSection() {
  return (
    <div className={styles.versionStage}>
      <div className={styles.notice}>
        <Alert
          className={noticeStyles.alert}
          title="Uma nova versão v3.1.0 do Umami está disponível!"
          actions={
            <>
              <Button variant="outline" size="sm">
                Ver mais
              </Button>
              <Button variant="quiet" size="sm">
                Fechar
              </Button>
            </>
          }
        />
      </div>
    </div>
  );
}
