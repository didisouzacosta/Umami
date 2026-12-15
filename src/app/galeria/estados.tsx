import { Button, Icon } from '@umami/react-zen';
import { Empty } from '@/components/common/Empty';
import { EmptyPlaceholder } from '@/components/common/EmptyPlaceholder';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { ErrorState } from '@/components/common/ErrorState';
import { Panel } from '@/components/common/Panel';
import {
  ChartSkeleton,
  ListSkeleton,
  MetricsSkeleton,
  TableSkeleton,
} from '@/components/ds/Skeleton';
import { ChartColumnBig, Plus } from '@/components/icons';
import styles from './galeria.module.css';

export function EstadosVaziosSection() {
  return (
    <div className={styles.empties}>
      <Panel title="Origens">
        <Empty message="Nenhum dado disponível" />
      </Panel>
      <Panel>
        <EmptyPlaceholder
          icon={<ChartColumnBig />}
          title="Nenhum site ainda"
          description="Adicione um site para começar a coletar visitas e eventos."
        >
          <Button variant="primary">
            <Icon>
              <Plus />
            </Icon>
            Adicionar site
          </Button>
        </EmptyPlaceholder>
      </Panel>
    </div>
  );
}

export function SkeletonSection() {
  return (
    <div className={styles.skeletons}>
      <div className={`${styles.wide} ${styles.skeletonMetrics}`}>
        <MetricsSkeleton change joined={false} className={styles.skeletonCard} />
      </div>
      <Panel>
        <span className={styles.skeletonTitle} />
        <ChartSkeleton height="208px" />
      </Panel>
      <Panel>
        <span className={styles.skeletonTitle} style={{ marginBottom: 0 }} />
        <div className={styles.skeletonList}>
          <ListSkeleton rows={5} />
        </div>
      </Panel>
      <div className={`${styles.wide} ${styles.skeletonCard} ${styles.skeletonTable}`}>
        <TableSkeleton rows={4} displayMode="table" />
      </div>
    </div>
  );
}

// Sem quadro na L2: o botão é a única função nova da E0.4.
export function ErroSection() {
  return (
    <div className={styles.empties}>
      <Panel title="Sites">
        <ErrorMessage onRetry={() => {}} />
      </Panel>
      <Panel title="Sites">
        <TableSkeleton displayMode="cards" />
      </Panel>
    </div>
  );
}

// L5.3 "Erro numa página": no app, src/app/(main)/error.tsx, dentro do shell.
export function ErroNaPaginaSection() {
  return (
    <div className={styles.globalState}>
      <ErrorState code="4f2a9c1e" onRetry={() => {}} />
    </div>
  );
}

// L5.3 "Erro inesperado (ErrorBoundary)" e "Erro no conteúdo (PageBody)": o mesmo estado, sem código.
export function ErroSemCodigoSection() {
  return (
    <div className={styles.globalState}>
      <ErrorState onRetry={() => {}} />
    </div>
  );
}
