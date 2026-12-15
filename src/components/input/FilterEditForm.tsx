import { Button } from '@umami/react-zen';
import { type ReactNode, useState } from 'react';
import { ModalFooter } from '@/components/ds/Modal';
import { useFilters, useMessages, useNavigation } from '@/components/hooks';
import { FieldFilters } from '@/components/input/FieldFilters';
import { FilterTabs } from '@/components/input/FilterTabs';
import { SegmentFilters } from '@/components/input/SegmentFilters';
import { PropertyFilters } from '@/components/property-data/PropertyFilters';
import {
  type FilterEditorValues,
  type FilterTab,
  getExcludedFields,
  getFilterTabs,
} from '@/lib/filter-editor';

export interface FilterEditFormProps {
  websiteId?: string;
  onChange?: (values: FilterEditorValues) => void;
  onClose?: () => void;
}

export function FilterEditForm({ websiteId, onChange, onClose }: FilterEditFormProps) {
  const {
    query: { segment, cohort, match },
    pathname,
  } = useNavigation();
  const { filters, eventPropertyFilters, sessionPropertyFilters } = useFilters();
  const { t, labels } = useMessages();
  const [currentFilters, setCurrentFilters] = useState(filters);
  const [currentEventPropertyFilters, setCurrentEventPropertyFilters] =
    useState(eventPropertyFilters);
  const [currentSessionPropertyFilters, setCurrentSessionPropertyFilters] =
    useState(sessionPropertyFilters);
  const [currentSegment, setCurrentSegment] = useState(segment);
  const [currentCohort, setCurrentCohort] = useState(cohort);
  const [currentMatch, setCurrentMatch] = useState<string>(match || 'all');

  const handleReset = () => {
    setCurrentFilters([]);
    setCurrentEventPropertyFilters([]);
    setCurrentSessionPropertyFilters([]);
    setCurrentSegment(undefined);
    setCurrentCohort(undefined);
    setCurrentMatch('all');
  };

  const handleSave = () => {
    onChange?.({
      filters: currentFilters,
      eventPropertyFilters: currentEventPropertyFilters,
      sessionPropertyFilters: currentSessionPropertyFilters,
      segment: currentSegment,
      cohort: currentCohort,
      match: currentMatch,
    });
    onClose?.();
  };

  const handleSegmentChange = (id: string, type: string) => {
    setCurrentSegment(type === 'segment' ? id : undefined);
    setCurrentCohort(type === 'cohort' ? id : undefined);
  };

  const content: Record<FilterTab, { label: string; content: ReactNode }> = {
    fields: {
      label: t(labels.fields),
      content: (
        <FieldFilters
          websiteId={websiteId}
          value={currentFilters}
          match={currentMatch}
          onChange={setCurrentFilters}
          onMatchChange={setCurrentMatch}
          exclude={getExcludedFields({ websiteId, pathname })}
        />
      ),
    },
    segments: {
      label: t(labels.segments),
      content: (
        <SegmentFilters
          key="segment"
          websiteId={websiteId}
          segmentId={currentSegment}
          onChange={handleSegmentChange}
        />
      ),
    },
    cohorts: {
      label: t(labels.cohorts),
      content: (
        <SegmentFilters
          key="cohort"
          type="cohort"
          websiteId={websiteId}
          segmentId={currentCohort}
          onChange={handleSegmentChange}
        />
      ),
    },
    'event-properties': {
      label: t(labels.eventProperties),
      content: (
        <PropertyFilters
          key="event"
          source="event"
          websiteId={websiteId}
          value={currentEventPropertyFilters}
          onChange={setCurrentEventPropertyFilters}
        />
      ),
    },
    'session-data': {
      label: t(labels.sessionData),
      content: (
        <PropertyFilters
          key="session"
          source="session"
          websiteId={websiteId}
          value={currentSessionPropertyFilters}
          onChange={setCurrentSessionPropertyFilters}
        />
      ),
    },
  };

  return (
    <>
      <FilterTabs
        tabs={getFilterTabs({ websiteId, pathname }).map(id => ({ id, ...content[id] }))}
      />
      <ModalFooter
        start={
          <Button variant="quiet" onPress={handleReset}>
            {t(labels.reset)}
          </Button>
        }
      >
        <Button onPress={onClose}>{t(labels.cancel)}</Button>
        <Button variant="primary" onPress={handleSave}>
          {t(labels.apply)}
        </Button>
      </ModalFooter>
    </>
  );
}
