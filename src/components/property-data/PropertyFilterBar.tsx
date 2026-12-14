'use client';
import { FilterChip, FilterChipAction, FilterChipBar } from '@/components/ds/FilterChip';
import { useMessages } from '@/components/hooks';
import { useOperatorLabels } from '@/components/hooks/useOperatorLabels';
import { X } from '@/components/icons';
import type { PropertyFilter } from '@/lib/types';

export function PropertyFilterBar({
  filters,
  onChange,
}: {
  filters: PropertyFilter[];
  onChange: (filters: PropertyFilter[]) => void;
}) {
  const { t, labels } = useMessages();
  const operatorLabels = useOperatorLabels();

  if (!filters.length) return null;

  return (
    <FilterChipBar
      actions={
        <FilterChipAction label={t(labels.clearAll)} icon={<X />} onPress={() => onChange([])} />
      }
    >
      {filters.map((filter, index) => (
        <FilterChip
          key={`${filter.propertyName}-${index}`}
          label={filter.propertyName}
          operator={operatorLabels[filter.operator] ?? filter.operator}
          value={filter.value}
          onRemove={() => onChange(filters.filter((_, i) => i !== index))}
        />
      ))}
    </FilterChipBar>
  );
}
