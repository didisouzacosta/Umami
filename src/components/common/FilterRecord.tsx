import { ListItem, Loading, Select, TextField } from '@umami/react-zen';
import { useEffect, useState } from 'react';
import { Empty } from '@/components/common/Empty';
import { MultiSelect, MultiSelectItem } from '@/components/common/MultiSelect';
import { FilterRow } from '@/components/ds/FilterFields';
import { useFilters, useFormat, useMessages, useWebsiteValuesQuery } from '@/components/hooks';
import { getSelectedValues } from '@/lib/filter-editor';
import { isSearchOperator } from '@/lib/params';

export interface FilterRecordProps {
  websiteId?: string;
  type: string;
  startDate: Date;
  endDate: Date;
  name: string;
  operator: string;
  value: string | string[];
  onSelect?: (name: string, value: any) => void;
  onRemove?: (name: string) => void;
  onChange?: (name: string, value: string) => void;
}

export function FilterRecord({
  websiteId,
  type,
  startDate,
  endDate,
  name,
  operator,
  value,
  onSelect,
  onRemove,
  onChange,
}: FilterRecordProps) {
  const { t, labels } = useMessages();
  const { fields, operators } = useFilters();
  // O segundo filtro do mesmo campo vem da URL como `path1`, com o campo em `type`.
  const label = (fields.find(f => f.name === name) ?? fields.find(f => f.name === type))?.label;
  const isSearch = isSearchOperator(operator);
  const [selected, setSelected] = useState<string[]>(() => getSelectedValues(value, operator));
  const [search, setSearch] = useState('');
  const { formatValue } = useFormat();
  const { data, isLoading } = useWebsiteValuesQuery({
    websiteId,
    type,
    search,
    startDate,
    endDate,
  });
  const items = data?.filter(({ value }) => value) || [];

  useEffect(() => {
    setSelected(getSelectedValues(value, operator));
  }, [operator, value]);

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleSelectOperator = (value: any) => {
    onSelect?.(name, value);
  };

  const handleSelectValue = (value: string) => {
    setSelected([value]);
    onChange?.(name, value);
  };

  const handleMultiSelectValue = (values: string[]) => {
    setSelected(values);
    onChange?.(name, values.join(','));
  };

  return (
    <FilterRow
      label={label}
      onRemove={() => onRemove?.(name)}
      operator={
        <Select
          value={operator}
          onChange={handleSelectOperator}
          buttonProps={{ 'aria-label': label }}
        >
          {operators
            .filter(({ type }) => type === 'string')
            .map(({ name, label }: any) => (
              <ListItem key={name} id={name}>
                {label}
              </ListItem>
            ))}
        </Select>
      }
      value={
        isSearch ? (
          <TextField aria-label={label} value={selected[0] || ''} onChange={handleSelectValue} />
        ) : (
          <MultiSelect
            value={selected}
            onChange={handleMultiSelectValue}
            searchValue={search}
            onSearch={handleSearch}
            placeholder={t(labels.select)}
            renderValue={values =>
              values.length > 0 ? values.map(v => formatValue(v, type)).join(', ') : undefined
            }
            renderEmptyState={() => (isLoading ? <Loading icon="dots" /> : <Empty />)}
            allowSearch
          >
            {items.map(({ value }) => (
              <MultiSelectItem key={value} value={value}>
                {formatValue(value, type)}
              </MultiSelectItem>
            ))}
          </MultiSelect>
        )
      }
    />
  );
}
