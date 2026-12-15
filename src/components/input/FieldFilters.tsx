import { endOfDay, subMonths } from 'date-fns';
import { FilterRecord } from '@/components/common/FilterRecord';
import { FilterFields } from '@/components/ds/FilterFields';
import { useFields } from '@/components/hooks';
import { groupFilterFields } from '@/lib/filter-editor';

export interface FieldFiltersProps {
  websiteId?: string;
  value?: { name: string; operator: string; value: string }[];
  exclude?: string[];
  match?: string;
  onChange?: (data: any) => void;
  onMatchChange?: (match: string) => void;
}

export function FieldFilters({
  websiteId,
  value: valueProp,
  exclude,
  match,
  onChange,
  onMatchChange,
}: FieldFiltersProps) {
  // Segments saved through the API, or by older versions, may have no filters.
  const value = valueProp ?? [];
  const { fields, groupLabels } = useFields();
  const startDate = subMonths(endOfDay(new Date()), 6);
  const endDate = endOfDay(new Date());

  const updateFilter = (index: number, props: Record<string, any>) => {
    onChange?.(value.map((filter, i) => (i === index ? { ...filter, ...props } : filter)));
  };

  return (
    <FilterFields
      groups={groupFilterFields(fields, groupLabels, exclude)}
      onAdd={name => onChange?.(value.concat({ name, operator: 'eq', value: '' }))}
      match={match}
      onMatchChange={onMatchChange}
    >
      {value.map((filter, index) => (
        <FilterRecord
          key={`${filter.name}-${index}`}
          websiteId={websiteId}
          type={filter.name}
          startDate={startDate}
          endDate={endDate}
          {...filter}
          onSelect={(_name, operator) => updateFilter(index, { operator })}
          onRemove={() => onChange?.(value.filter((_, i) => i !== index))}
          onChange={(_name, val) => updateFilter(index, { value: val })}
        />
      ))}
    </FilterFields>
  );
}
