'use client';
import { Button } from '@umami/react-zen';
import { useState } from 'react';
import { ModalFooter } from '@/components/ds/Modal';
import { useMessages } from '@/components/hooks';
import type { PropertyDataSource } from '@/components/hooks/queries/usePropertyFieldsQuery';
import styles from '@/components/input/FilterTabs.module.css';
import type { PropertyFilter } from '@/lib/types';
import { PropertyFilters } from './PropertyFilters';

export function PropertyFilterEditForm({
  source,
  websiteId,
  eventName,
  fields: providedFields,
  value,
  onApply,
  onClose,
}: {
  source: PropertyDataSource;
  websiteId: string;
  eventName?: string;
  fields?: Array<{ propertyName: string; dataType: number }>;
  value: PropertyFilter[];
  onApply: (filters: PropertyFilter[]) => void;
  onClose: () => void;
}) {
  const { t, labels } = useMessages();
  const [filters, setFilters] = useState<PropertyFilter[]>(value);

  return (
    <>
      <div className={styles.panel}>
        <PropertyFilters
          source={source}
          websiteId={websiteId}
          eventName={eventName}
          fields={providedFields}
          value={filters}
          onChange={setFilters}
        />
      </div>
      <ModalFooter
        start={
          <Button variant="quiet" onPress={() => setFilters([])}>
            {t(labels.reset)}
          </Button>
        }
      >
        <Button onPress={onClose}>{t(labels.cancel)}</Button>
        <Button
          variant="primary"
          onPress={() => {
            onApply(filters);
            onClose();
          }}
        >
          {t(labels.apply)}
        </Button>
      </ModalFooter>
    </>
  );
}
