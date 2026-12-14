import { Button, DataColumn, Icon } from '@umami/react-zen';
import grid from '@/components/common/DataGrid.module.css';
import Link from '@/components/common/Link';
import { Pager } from '@/components/common/Pager';
import { SortableLabel } from '@/components/common/SortableLabel';
import { ViewToggle } from '@/components/common/ViewToggle';
import { DataTable } from '@/components/ds/DataTable';
import { Menu } from '@/components/icons';
import type { DisplayMode } from '@/lib/table-cards';
import styles from './galeria.module.css';

const noop = () => {};

const SORTS = [
  { id: 'nenhuma' },
  { id: 'nenhuma-hover', state: 'hover' },
  { id: 'crescente', direction: 'asc' as const },
  { id: 'crescente-hover', direction: 'asc' as const, state: 'hover' },
  { id: 'decrescente', direction: 'desc' as const },
  { id: 'decrescente-hover', direction: 'desc' as const, state: 'hover' },
];

export function OrdenacaoSection() {
  return (
    <div className={styles.sorts}>
      {SORTS.map(({ id, state, direction }) => (
        <div key={id} data-state={state}>
          <SortableLabel label="Nome" sortKey="name" onSort={noop} direction={direction} />
        </div>
      ))}
    </div>
  );
}

const VIEWS: { value: DisplayMode; state?: string }[] = [
  { value: 'table' },
  { value: 'table', state: 'hover' },
  { value: 'cards' },
  { value: 'cards', state: 'hover' },
];

export function TrocaDeVisaoSection() {
  return (
    <div className={styles.views}>
      {VIEWS.map(({ value, state }) => (
        <div key={`${value}-${state}`} data-state={state}>
          <ViewToggle value={value} onChange={noop} />
        </div>
      ))}
    </div>
  );
}

const SITES = [
  { id: '1', name: 'Blog pessoal', domain: 'blog.exemplo.com.br', created: '3 de out. de 2026' },
  { id: '2', name: 'Loja Exemplo', domain: 'loja.exemplo.com.br', created: '12 de nov. de 2026' },
  { id: '3', name: 'Documentação', domain: 'docs.exemplo.com.br', created: '28 de ago. de 2026' },
  {
    id: '4',
    name: 'Landing de dezembro',
    domain: 'promo.exemplo.com.br',
    created: '1 de dez. de 2026',
  },
];

const sort = (label: string, direction?: 'asc') => (
  <SortableLabel label={label} sortKey={label} onSort={noop} direction={direction} />
);

// `sortable` desligado no cartão: o quadro mostra o cartão sozinho, sem a linha de ordenação.
const renderTable = (data: typeof SITES, displayMode: DisplayMode, sortable: boolean) => (
  <DataTable data={data} displayMode={displayMode}>
    <DataColumn id="name" label={sortable ? sort('Nome', 'asc') : 'Nome'}>
      {(row: any) => <Link href="/galeria">{row.name}</Link>}
    </DataColumn>
    <DataColumn id="domain" label={sortable ? sort('Domínio') : 'Domínio'} width="256px" />
    <DataColumn id="created" label={sortable ? sort('Criado em') : 'Criado em'} width="180px" />
    <DataColumn id="action" label=" " align="end" width="48px">
      {() => (
        <Button variant="quiet" aria-label="Ações">
          <Icon size="sm">
            <Menu />
          </Icon>
        </Button>
      )}
    </DataColumn>
  </DataTable>
);

export function TabelaSection() {
  return (
    <div className={styles.table}>
      <div className={`${grid.content} ${grid.box}`}>
        {renderTable(SITES, 'table', true)}
        <div className={grid.pager}>
          <Pager page={1} pageSize={20} count={248} onPageChange={noop} />
        </div>
      </div>
    </div>
  );
}

export function CartaoDeLinhaSection() {
  return <div className={styles.rowCard}>{renderTable([SITES[1]], 'cards', false)}</div>;
}
