'use client';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { FilterFields } from '@/components/ds/FilterFields';
import { usePropertyFieldsQuery } from '@/components/hooks';
import type { PropertyDataSource } from '@/components/hooks/queries/usePropertyFieldsQuery';
import { newPropertyFilter, uniqueProperties } from '@/lib/filter-editor';
import type { PropertyFilter } from '@/lib/types';
import { PropertyFilterRecord } from './PropertyFilterRecord';

export function PropertyFilters({
  source,
  websiteId,
  eventName,
  fields: providedFields,
  value: valueProp,
  onChange,
}: {
  source: PropertyDataSource;
  websiteId: string;
  eventName?: string;
  fields?: Array<{ propertyName: string; dataType: number }>;
  value?: PropertyFilter[] | null;
  onChange: (filters: PropertyFilter[]) => void;
}) {
  // Segments saved before session property filters existed have no value for this field.
  const value = valueProp ?? [];
  const {
    data: queriedFields,
    isLoading,
    isFetching,
  } = usePropertyFieldsQuery(source, websiteId, eventName, {
    enabled: !providedFields,
  });
  const fields = uniqueProperties<{ propertyName: string; dataType: number }>(
    providedFields ?? queriedFields,
  );

  const handleAdd = (name: string) => {
    const field = fields.find(({ propertyName }) => propertyName === name);

    if (field) {
      onChange([...value, newPropertyFilter(field)]);
    }
  };

  return (
    <LoadingPanel
      data={fields}
      isLoading={!providedFields && isLoading}
      isFetching={!providedFields && isFetching}
      isEmpty={!fields.length}
      minHeight="120px"
      loadingPlacement="absolute"
    >
      <FilterFields
        groups={[
          {
            key: source,
            items: fields.map(({ propertyName }) => ({ id: propertyName, label: propertyName })),
          },
        ]}
        onAdd={handleAdd}
      >
        {value.map((filter, index) => (
          <PropertyFilterRecord
            key={`${filter.propertyName}-${index}`}
            source={source}
            websiteId={websiteId}
            eventName={eventName}
            filter={filter}
            filters={value}
            onChange={nextFilter =>
              onChange(value.map((item, i) => (i === index ? nextFilter : item)))
            }
            onRemove={() => onChange(value.filter((_, i) => i !== index))}
          />
        ))}
      </FilterFields>
    </LoadingPanel>
  );
}
