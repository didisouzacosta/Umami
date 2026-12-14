'use client';

import type { ReactNode } from 'react';
import { useNavigation } from '@/components/hooks';
import { ChevronDown, ChevronsUpDown, ChevronUp } from '@/components/icons';
import styles from './SortableLabel.module.css';

type SortDirection = 'asc' | 'desc';

export interface SortableLabelProps {
  label: ReactNode;
  sortKey: string;
  defaultDirection?: SortDirection;
  /**
   * Sorts in local state instead of the URL, for a table that sorts rows it already holds.
   * Receives the next direction; pair it with `direction`.
   */
  onSort?: (direction: SortDirection) => void;
  /** The current direction when this column is the sorted one. Only read with `onSort`. */
  direction?: SortDirection | null;
}

export function SortableLabel({
  label,
  sortKey,
  defaultDirection = 'asc',
  onSort,
  direction: localDirection,
}: SortableLabelProps) {
  const { router, query, updateParams } = useNavigation();
  const isActive = onSort ? !!localDirection : query.orderBy === sortKey;
  const isDescending = onSort ? localDirection === 'desc' : query.sortDescending === 'true';
  const direction = isActive ? (isDescending ? 'desc' : 'asc') : undefined;

  const getNextDirection = (): SortDirection => {
    if (!isActive) {
      return defaultDirection;
    }

    return direction === 'desc' ? 'asc' : 'desc';
  };

  const handleSort = () => {
    const nextDirection = getNextDirection();

    if (onSort) {
      onSort(nextDirection);
      return;
    }

    router.push(
      updateParams({
        orderBy: sortKey,
        sortDescending: nextDirection === 'desc' ? 'true' : undefined,
        page: 1,
      }),
    );
  };

  const SortIcon = !direction ? ChevronsUpDown : direction === 'desc' ? ChevronDown : ChevronUp;

  return (
    <button
      type="button"
      onClick={handleSort}
      className={isActive ? `${styles.sort} ${styles.active}` : styles.sort}
      aria-pressed={isActive}
    >
      <span>{label}</span>
      <SortIcon className={styles.icon} aria-hidden />
    </button>
  );
}
