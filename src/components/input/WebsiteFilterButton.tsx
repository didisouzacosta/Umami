import { Checkbox } from '@umami/react-zen';
import { useState } from 'react';
import { useFilters, useMessages, useNavigation } from '@/components/hooks';
import { ListFilter } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';
import { FilterEditForm } from '@/components/input/FilterEditForm';
import { canExcludeBounce, type FilterEditorValues, getFilterParams } from '@/lib/filter-editor';
import styles from './FilterTabs.module.css';

export function WebsiteFilterButton({
  websiteId,
  allowBounceFilter,
}: {
  websiteId?: string;
  allowBounceFilter?: boolean;
  position?: 'bottom' | 'top' | 'left' | 'right';
  alignment?: 'end' | 'center' | 'start';
}) {
  const { t, labels } = useMessages();
  const { updateParams, pathname, router, query } = useNavigation();
  const { filters: currentFilters } = useFilters();
  const [excludeBounce, setExcludeBounce] = useState(!!query.excludeBounce);

  // O formulário lê a URL ao montar, a cada abertura. "Excluir rejeição", que fica no cabeçalho, também.
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setExcludeBounce(!!query.excludeBounce);
    }
  };

  const handleChange = (values: FilterEditorValues) => {
    router.push(
      updateParams(getFilterParams({ ...values, excludeBounce, query, currentFilters, pathname })),
    );
  };

  return (
    <DialogButton
      icon={<ListFilter />}
      label={t(labels.filter)}
      title={t(labels.filters)}
      variant="outline"
      fillPhone
      dialogClassName={styles.body}
      onOpenChange={handleOpenChange}
      headerAction={
        canExcludeBounce(pathname, allowBounceFilter) && (
          <Checkbox isSelected={excludeBounce} onChange={setExcludeBounce}>
            {t(labels.excludeBounce)}
          </Checkbox>
        )
      }
    >
      {({ close }) => (
        <FilterEditForm websiteId={websiteId} onChange={handleChange} onClose={close} />
      )}
    </DialogButton>
  );
}
