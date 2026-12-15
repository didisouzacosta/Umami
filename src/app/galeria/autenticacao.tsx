import { AuthPanel } from '@/components/ds/AuthPanel';
import styles from './galeria.module.css';

// Painel de autenticação (L6): sobre o canvas, como no quadro l6-painel, e na tela de 1440, como no
// login (16 px de recuo sobre a superfície). Com movimento, ele anima aqui também.
export function PainelDeAutenticacaoSection() {
  return (
    <div className={styles.authFrame}>
      <AuthPanel className={styles.authPanel} />
    </div>
  );
}

export function PainelDeAutenticacaoNaTelaSection() {
  return (
    <div className={styles.authScreen}>
      <AuthPanel className={styles.authPanel} />
    </div>
  );
}

// A janela de 1024 × 768: o desenho encolhe com a largura do painel e continua preso à base.
export function PainelDeAutenticacaoEstreitoSection() {
  return (
    <div className={styles.authScreen}>
      <AuthPanel className={styles.authPanelNarrow} />
    </div>
  );
}
