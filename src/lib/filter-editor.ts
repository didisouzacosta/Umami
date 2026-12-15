// Regras do editor de filtros (E0.6.8): abas e campos de cada tela, e o que vai para a URL ao
// aplicar. O visual está em `components/ds/FilterFields`.
import { format } from 'date-fns';
import { DATA_TYPE, OPERATORS } from '@/lib/constants';
import {
  filtersArrayToObject,
  isSearchOperator,
  serializeSessionPropertyFilters,
  serializeUniversalEventPropertyFilters,
} from '@/lib/params';
import type { EventPropertyFilter, PropertyFilter, SessionPropertyFilter } from '@/lib/types';

export type FilterTab = 'fields' | 'segments' | 'cohorts' | 'event-properties' | 'session-data';

type Screen = { websiteId?: string; pathname: string };

const isPixelOrLink = ({ websiteId, pathname }: Screen) =>
  !websiteId || pathname.includes('/pixels') || pathname.includes('/links');

const isEventsPage = (pathname: string) => pathname.endsWith('/events');

export function getFilterTabs(screen: Screen): FilterTab[] {
  if (isPixelOrLink(screen)) {
    return ['fields'];
  }

  return [
    'fields',
    'segments',
    'cohorts',
    ...(isEventsPage(screen.pathname) ? (['event-properties'] as const) : []),
    'session-data',
  ];
}

/** Campos que a tela não aceita como filtro. */
export function getExcludedFields(screen: Screen): string[] {
  const { pathname } = screen;

  if (isPixelOrLink(screen)) {
    return ['path', 'title', 'hostname', 'distinctId', 'tag', 'event'];
  }

  if (pathname.includes('/performance')) {
    return [
      'referrer',
      'query',
      'event',
      'tag',
      'distinctId',
      'utmSource',
      'utmMedium',
      'utmCampaign',
      'utmContent',
      'utmTerm',
    ];
  }

  return ['/events', '/replays', '/heatmaps'].some(page => pathname.endsWith(page))
    ? []
    : ['event'];
}

/** "Excluir rejeição" só vale na visão geral, ou onde a tela a libera. */
export function canExcludeBounce(pathname: string, allowBounceFilter = false) {
  return (
    allowBounceFilter ||
    /^\/teams\/[^/]+\/websites\/[^/]+$/.test(pathname) ||
    /^\/share\/[^/]+$/.test(pathname)
  );
}

export interface FilterFieldGroup {
  key: string;
  label?: string;
  items: { id: string; label: string }[];
}

/** Os campos por grupo, na ordem dos grupos e sem os vazios. */
export function groupFilterFields(
  fields: { name: string; filterLabel: string; group: string }[],
  groups: { key: string; label: string }[],
  exclude: string[] = [],
): FilterFieldGroup[] {
  return groups
    .map(({ key, label }) => ({
      key,
      label,
      items: fields
        .filter(({ name, group }) => group === key && !exclude.includes(name))
        .map(({ name, filterLabel }) => ({ id: name, label: filterLabel })),
    }))
    .filter(({ items }) => items.length > 0);
}

/** Na busca (contém, regex), a vírgula faz parte do valor. Nos outros, separa os valores. */
export function getSelectedValues(value: string | string[], operator: string) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  return isSearchOperator(operator) ? [value] : value.split(',');
}

export interface FilterEditorValues {
  filters: any[];
  eventPropertyFilters?: EventPropertyFilter[];
  sessionPropertyFilters?: SessionPropertyFilter[];
  segment?: string;
  cohort?: string;
  match?: string;
  excludeBounce?: boolean;
}

const clearKeys = (keys: string[]) => Object.fromEntries(keys.map(key => [key, undefined]));

const withValue = <T extends { value: any }>(filters: T[] = []) => filters.filter(f => f.value);

/** O que o Aplicar muda na URL. Use com `updateParams`. */
export function getFilterParams({
  filters,
  eventPropertyFilters,
  sessionPropertyFilters,
  segment,
  cohort,
  match,
  excludeBounce,
  query,
  currentFilters,
  pathname,
}: FilterEditorValues & {
  query: Record<string, any>;
  currentFilters: { name: string }[];
  pathname: string;
}): Record<string, string | undefined> {
  return {
    ...clearKeys(currentFilters.map(({ name }) => name)),
    ...clearKeys(Object.keys(query).filter(key => /^[es]pf\d+$/.test(key))),
    ...filtersArrayToObject(withValue(filters)),
    ...(isEventsPage(pathname)
      ? serializeUniversalEventPropertyFilters(withValue(eventPropertyFilters))
      : {}),
    ...serializeSessionPropertyFilters(withValue(sessionPropertyFilters)),
    segment,
    cohort,
    match: match && match !== 'all' ? match : undefined,
    excludeBounce: excludeBounce ? 'true' : undefined,
  };
}

type Property = { propertyName: string; dataType?: number };

/**
 * A mesma propriedade pode estar guardada em mais de um tipo. Fica o primeiro, que é o mais comum:
 * a lista vem ordenada por número de sessões.
 */
export function uniqueProperties<T extends Property>(properties: T[] = []): T[] {
  const seen = new Set<string>();

  return properties.filter(({ propertyName }) => {
    if (seen.has(propertyName)) return false;
    seen.add(propertyName);
    return true;
  });
}

/** Linha nova de um filtro de propriedade, com o operador e o valor do tipo. */
export function newPropertyFilter(property: Property, today = new Date()): PropertyFilter {
  const { propertyName } = property;
  const dataType = property.dataType ?? DATA_TYPE.string;
  const defaults: Record<number, Pick<PropertyFilter, 'operator' | 'value'>> = {
    [DATA_TYPE.boolean]: { operator: OPERATORS.equals, value: 'true' },
    [DATA_TYPE.date]: { operator: OPERATORS.before, value: format(today, 'yyyy-MM-dd') },
    [DATA_TYPE.array]: { operator: OPERATORS.contains, value: '' },
  };

  return {
    propertyName,
    dataType,
    ...(defaults[dataType] ?? { operator: OPERATORS.equals, value: '' }),
  };
}
