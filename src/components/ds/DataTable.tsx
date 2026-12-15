import { type DataTableProps, DataTable as ZenDataTable } from '@umami/react-zen';
import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { SortableLabel } from '@/components/common/SortableLabel';
import { useMobile } from '@/components/hooks/useMobile';
import { splitCardColumns } from '@/lib/table-cards';
import { getColumnTrack } from '@/lib/table-columns';
import grid from './CardGrid.module.css';
import styles from './DataTable.module.css';

type Column = {
  id: string;
  label?: ReactNode;
  hidden?: boolean;
  children?: ReactNode | ((row: any, index: number) => ReactNode);
};

const isSortable = (label: ReactNode): label is ReactElement<{ label: ReactNode }> =>
  isValidElement(label) && label.type === SortableLabel;

const getValue = ({ id, children }: Column, row: any, index: number) =>
  typeof children === 'function' ? children(row, index) : (children ?? row[id]);

// A DataTable do zen com o visual da L2, e duas correções:
// - no zen, o cabeçalho e cada linha são grades separadas, e um nome maior que a coluna passa por
//   cima do vizinho. Aqui as linhas usam as colunas da tabela (subgrid), que crescem com o nome;
// - os cartões são próprios: título com as ações ao lado e campos com o rótulo sobre o valor.
export interface DsDataTableProps extends DataTableProps {
  /**
   * Cartão próprio de cada linha na visão de cartões, no lugar do cartão genérico montado das colunas.
   * A ordenação continua na linha de cima, e a grade é a da `CardGrid`. A tabela não muda.
   */
  renderCard?: (row: any, index: number) => ReactNode;
}

export function DataTable({ children, className, style, renderCard, ...props }: DsDataTableProps) {
  const { isPhone } = useMobile();
  // Quem não escolhe ganha cartões no celular: nenhuma tabela cabe em 375 px.
  const displayMode = props.displayMode ?? (isPhone ? 'cards' : 'table');

  if (displayMode === 'cards') {
    const columns = Children.toArray(children)
      .filter(isValidElement)
      .map(child => child.props as Column);

    return <Cards data={props.data} columns={columns} renderCard={renderCard} />;
  }

  const tracks: string[] = [];
  const columns = Children.map(children, child => {
    if (!isValidElement(child)) {
      return child;
    }

    const column = child as ReactElement<any>;

    if (column.props.hidden) {
      return column;
    }

    const { align, label, width } = column.props;
    const { track, fixed, minWidth } = getColumnTrack(width);
    const isAction = tracks.length > 0 && splitCardColumns([{}, { label }]).actions.length > 0;
    tracks.push(track);

    return cloneElement(column, {
      className: [
        fixed && styles.fixed,
        align === 'end' && styles.end,
        isAction && styles.action,
        column.props.className,
      ]
        .filter(Boolean)
        .join(' '),
      style: minWidth ? { minWidth, ...column.props.style } : column.props.style,
    });
  });

  return (
    <div className={styles.scroll}>
      <ZenDataTable
        {...props}
        displayMode={displayMode}
        className={[styles.table, className].filter(Boolean).join(' ')}
        style={{ ...style, gridTemplateColumns: tracks.join(' ') }}
      >
        {columns}
      </ZenDataTable>
    </div>
  );
}

function Cards({
  data = [],
  columns,
  renderCard,
}: {
  data?: any[];
  columns: Column[];
  renderCard?: DsDataTableProps['renderCard'];
}) {
  const { title, fields, actions } = splitCardColumns(columns);
  const sortable = columns.filter(({ label, hidden }) => !hidden && isSortable(label));

  return (
    <div className={styles.list}>
      {/* A ordenação do cabeçalho da tabela, uma vez só em vez de repetida em cada cartão. */}
      {data.length > 0 && sortable.length > 0 && (
        <div className={styles.sort} data-card-sort>
          {sortable.map(({ id, label }) => (
            <span key={id}>{label}</span>
          ))}
        </div>
      )}
      {renderCard ? (
        <div className={grid.root}>
          <div className={grid.grid}>
            {data.map((row, index) => (
              <Fragment key={`${row.id}-${index}`}>{renderCard(row, index)}</Fragment>
            ))}
          </div>
        </div>
      ) : (
        <GenericCards data={data} title={title} fields={fields} actions={actions} />
      )}
    </div>
  );
}

function GenericCards({
  data,
  title,
  fields,
  actions,
}: { data: any[] } & ReturnType<typeof splitCardColumns<Column>>) {
  return (
    <div className={styles.cards}>
      {data.map((row, index) => (
        <article key={`${row.id}-${index}`} className={styles.card}>
          <header className={styles.header}>
            <div className={styles.title}>{title && getValue(title, row, index)}</div>
            {actions.length > 0 && (
              <div className={styles.actions}>
                {actions.map(column => (
                  <div key={column.id}>{getValue(column, row, index)}</div>
                ))}
              </div>
            )}
          </header>
          {fields.length > 0 && (
            <dl className={styles.fields}>
              {fields.map(column => (
                <div key={column.id} className={styles.field}>
                  <dt>{isSortable(column.label) ? column.label.props.label : column.label}</dt>
                  <dd>{getValue(column, row, index)}</dd>
                </div>
              ))}
            </dl>
          )}
        </article>
      ))}
    </div>
  );
}
