import { type DataTableProps, DataTable as ZenDataTable } from '@umami/react-zen';
import { Children, cloneElement, isValidElement, type ReactElement } from 'react';
import { getColumnTrack } from '@/lib/table-columns';
import styles from './DataTable.module.css';

// A DataTable do zen, com duas correções:
// - no zen, o cabeçalho e cada linha são grades separadas, e um nome maior que a coluna passa por
//   cima do vizinho. Aqui as linhas usam as colunas da tabela (subgrid), que crescem com o nome;
// - nos cartões do celular, um valor comprido quebra a linha em vez de sair da tela.
export function DataTable({ children, className, style, ...props }: DataTableProps) {
  if (props.displayMode === 'cards') {
    return (
      <div className={styles.cards}>
        <ZenDataTable {...props} className={className} style={style}>
          {children}
        </ZenDataTable>
      </div>
    );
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

    const { track, fixed, minWidth } = getColumnTrack(column.props.width);
    tracks.push(track);

    return cloneElement(column, {
      className: [fixed && styles.fixed, column.props.className].filter(Boolean).join(' '),
      style: minWidth ? { minWidth, ...column.props.style } : column.props.style,
    });
  });

  return (
    <div className={styles.scroll}>
      <ZenDataTable
        {...props}
        className={[styles.table, className].filter(Boolean).join(' ')}
        style={{ ...style, gridTemplateColumns: tracks.join(' ') }}
      >
        {columns}
      </ZenDataTable>
    </div>
  );
}
