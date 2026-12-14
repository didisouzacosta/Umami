import { useSpring, useTransform } from 'motion/react';
import { type ReactNode, useEffect } from 'react';
import { List, type RowComponentProps } from 'react-window';
import { AnimatedDiv } from '@/components/common/AnimatedDiv';
import { Empty } from '@/components/common/Empty';
import { useMessages } from '@/components/hooks';
import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { formatLongNumber } from '@/lib/format';
import { getBarWidth } from '@/lib/list-bar';
import styles from './ListTable.module.css';

// A linha de 32 px mais o espaço de 4.
const ITEM_SIZE = 36;

interface ListData {
  label: string;
  count: number;
  percent: number;
  /** A cor da fatia, quando a lista é a legenda da rosca ao lado. */
  color?: string;
}

export interface ListTableProps {
  data?: ListData[];
  title?: string;
  metric?: string;
  className?: string;
  renderLabel?: (data: ListData, index: number) => ReactNode;
  renderChange?: (data: ListData, index: number) => ReactNode;
  animate?: boolean;
  virtualize?: boolean;
  showPercentage?: boolean;
  itemCount?: number;
  formatCount?: (n: number) => string;
}

export function ListTable({
  data = [],
  title,
  metric,
  renderLabel,
  renderChange,
  animate = true,
  virtualize = false,
  showPercentage = true,
  itemCount = 10,
  formatCount,
}: ListTableProps) {
  const { t, labels } = useMessages();
  const reducedMotion = useReducedMotion();

  const getRow = (row: ListData, index: number) => {
    const { label, count, percent, color } = row;

    return (
      <AnimatedRow
        key={`${label}${index}`}
        label={renderLabel ? renderLabel(row, index) : (label ?? t(labels.unknown))}
        value={count}
        percent={percent}
        color={color}
        animate={animate && !virtualize && !reducedMotion}
        showPercentage={showPercentage}
        change={renderChange ? renderChange(row, index) : null}
        formatCount={formatCount}
      />
    );
  };

  return (
    <div className={styles.list}>
      <div className={styles.header}>
        <span>{title}</span>
        <span>{metric}</span>
      </div>
      <div className={styles.rows}>
        {data?.length === 0 && <Empty />}
        {virtualize && data.length > 0 ? (
          <List
            style={{ width: '100%', height: itemCount * ITEM_SIZE }}
            defaultHeight={itemCount * ITEM_SIZE}
            rowCount={data.length}
            rowHeight={ITEM_SIZE}
            rowComponent={ListTableRow}
            rowProps={{ renderRow: index => getRow(data[index], index) }}
          />
        ) : (
          data.map(getRow)
        )}
      </div>
    </div>
  );
}

function ListTableRow({
  index,
  style,
  renderRow,
}: RowComponentProps<{ renderRow: (index: number) => ReactNode }>) {
  return <div style={style}>{renderRow(index)}</div>;
}

const AnimatedRow = ({
  label,
  value = 0,
  percent,
  color,
  change,
  animate,
  showPercentage = true,
  formatCount,
}) => {
  const y = !Number.isNaN(value) ? value : 0;
  const ySpring = useSpring(0, { stiffness: 170, damping: 26 });
  const widthSpring = useSpring(0, { stiffness: 170, damping: 26 });
  const yText = useTransform(ySpring, n => (formatCount ? formatCount(n) : formatLongNumber(n)));
  const widthText = useTransform(widthSpring, n => `${n?.toFixed?.(0)}%`);
  const barWidth = useTransform(widthSpring, getBarWidth);

  useEffect(() => {
    if (animate) {
      ySpring.set(y);
      widthSpring.set(percent);
    } else {
      ySpring.jump(y);
      widthSpring.jump(percent);
    }
  }, [y, percent, animate, ySpring, widthSpring]);

  return (
    <div className={styles.row}>
      {showPercentage && (
        <AnimatedDiv
          aria-hidden
          className={styles.bar}
          style={{ width: animate ? barWidth : getBarWidth(percent) }}
        />
      )}
      {color && <span aria-hidden className={styles.dot} style={{ backgroundColor: color }} />}
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>
        {change}
        <AnimatedDiv title={String(value)}>
          {animate ? yText : formatCount ? formatCount(y) : formatLongNumber(y)}
        </AnimatedDiv>
      </div>
      {showPercentage && (
        <AnimatedDiv className={styles.percent}>
          {animate ? widthText : `${percent?.toFixed?.(0)}%`}
        </AnimatedDiv>
      )}
    </div>
  );
};
