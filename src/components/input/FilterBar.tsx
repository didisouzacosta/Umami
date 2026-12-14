import { Dialog, Modal } from '@umami/react-zen';
import { useState } from 'react';
import { SegmentEditForm } from '@/app/(main)/websites/[websiteId]/segments/SegmentEditForm';
import { ControlledDialog } from '@/components/common/ControlledDialog';
import { FilterChip, FilterChipAction, FilterChipBar } from '@/components/ds/FilterChip';
import {
  useFilters,
  useFormat,
  useMessages,
  useMobile,
  useNavigation,
  useWebsiteSegmentQuery,
} from '@/components/hooks';
import { Bookmark, X } from '@/components/icons';
import {
  clearFilterParams,
  hasActiveFilters,
  isSearchOperator,
  removePropertyFilterParams,
} from '@/lib/params';

export function FilterBar({ websiteId }: { websiteId?: string }) {
  const { t, labels } = useMessages();
  const { isMobile } = useMobile();
  const { formatValue } = useFormat();
  const { router, pathname, updateParams, query } = useNavigation();
  const { segment, cohort, excludeBounce } = query;
  const { filters, eventPropertyFilters, sessionPropertyFilters, operatorLabels } = useFilters();
  const { data, isLoading } = useWebsiteSegmentQuery(websiteId, segment || cohort);
  const [showSaveSegment, setShowSaveSegment] = useState(false);
  const canSaveSegment =
    !!websiteId &&
    (filters.length > 0 || sessionPropertyFilters.length > 0) &&
    eventPropertyFilters.length === 0 &&
    !segment &&
    !cohort &&
    !pathname.includes('/share');

  const handleRemove = (param: string) => {
    router.push(updateParams({ [param]: undefined }));
  };

  const handlePropertyFilterRemove = (prefix: 'epf' | 'spf', index: number) => {
    router.push(updateParams(removePropertyFilterParams(query, prefix, index)));
  };

  const handleClearAll = () => {
    router.push(updateParams(clearFilterParams(query)));
  };

  if (!hasActiveFilters(query, filters, eventPropertyFilters, sessionPropertyFilters)) {
    return null;
  }

  return (
    <>
      <FilterChipBar
        actions={
          <>
            {canSaveSegment && (
              <FilterChipAction
                label={t(labels.saveSegment)}
                icon={<Bookmark />}
                onPress={() => setShowSaveSegment(true)}
              />
            )}
            <FilterChipAction label={t(labels.clearAll)} icon={<X />} onPress={handleClearAll} />
          </>
        }
      >
        {segment && !isLoading && (
          <FilterChip
            label={t(labels.segment)}
            operator="·"
            value={data?.name || segment}
            onRemove={() => handleRemove('segment')}
          />
        )}
        {cohort && !isLoading && (
          <FilterChip
            label={t(labels.cohort)}
            operator="·"
            value={data?.name || cohort}
            onRemove={() => handleRemove('cohort')}
          />
        )}
        {filters.map(({ name, type, label, operator, value }) => (
          <FilterChip
            key={name}
            label={label}
            operator={operatorLabels[operator]}
            value={
              isSearchOperator(operator)
                ? value
                : String(value)
                    .split(',')
                    .map(v => formatValue(v, type || name))
                    .join(', ')
            }
            onRemove={() => handleRemove(name)}
          />
        ))}
        {eventPropertyFilters.map((filter, index) => (
          <FilterChip
            key={`epf${index}`}
            label={`${t(labels.eventProperties)}: ${filter.propertyName}`}
            operator={operatorLabels[filter.operator]}
            value={filter.value}
            onRemove={() => handlePropertyFilterRemove('epf', index)}
          />
        ))}
        {sessionPropertyFilters.map((filter, index) => (
          <FilterChip
            key={`spf${index}`}
            label={`${t(labels.sessionData)}: ${filter.propertyName}`}
            operator={operatorLabels[filter.operator]}
            value={filter.value}
            onRemove={() => handlePropertyFilterRemove('spf', index)}
          />
        ))}
        {excludeBounce && (
          <FilterChip
            label={t(labels.excludeBounce)}
            onRemove={() => handleRemove('excludeBounce')}
          />
        )}
      </FilterChipBar>
      {/* Controlled rather than a DialogTrigger: TooltipTrigger does not forward the trigger's click handler. */}
      <ControlledDialog>
        <Modal
          placement={isMobile ? 'fullscreen' : 'center'}
          isOpen={showSaveSegment}
          onOpenChange={setShowSaveSegment}
        >
          <Dialog
            title={t(labels.segment)}
            style={{
              width: isMobile ? '100%' : '800px',
              height: isMobile ? '100%' : undefined,
              minHeight: 300,
              maxHeight: isMobile ? '100%' : 'calc(100dvh - 40px)',
              overflowY: 'auto',
              padding: '32px',
            }}
          >
            {({ close }) => {
              return (
                <SegmentEditForm
                  websiteId={websiteId}
                  onClose={close}
                  filters={filters}
                  sessionPropertyFilters={sessionPropertyFilters}
                />
              );
            }}
          </Dialog>
        </Modal>
      </ControlledDialog>
    </>
  );
}
