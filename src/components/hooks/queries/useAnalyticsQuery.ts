import { type AnalyticsParameters, serializeAnalyticsQuery } from '@/lib/analytics-query';
import type { keepPreviousOf } from '@/lib/keep-previous';
import type { ReactQueryOptions } from '@/lib/types';
import { useApi } from '../useApi';
import { useDateParameters } from '../useDateParameters';
import { useFilterParameters } from '../useFilterParameters';
import { useModified } from '../useModified';
import { useTimezone } from '../useTimezone';

export function useAnalyticsQuery<T>(
  path: string,
  params: AnalyticsParameters & Record<string, any>,
  options?: ReactQueryOptions<T>,
  /** Quando os dados anteriores ficam na tela durante a nova busca, a partir da chave. */
  getPlaceholder?: (key: Record<string, unknown>) => ReturnType<typeof keepPreviousOf>,
) {
  const { get, useQuery } = useApi();
  const { startAt, endAt, timezone, unit } = useDateParameters();
  const { toUtc } = useTimezone();
  const filters = useFilterParameters({ includePagination: false });
  const { modified } = useModified(`websites:${path.split('/')[0]}`);
  const { startDate, endDate, ...rest } = params;
  const query = serializeAnalyticsQuery({
    startAt,
    endAt,
    timezone,
    unit,
    ...filters,
    ...Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined)),
    // Dates arrive as profile-timezone wall-clock times, as useDateRange({ timezone }) returns them.
    ...(startDate != null && { startDate: toUtc(startDate) }),
    ...(endDate != null && { endDate: toUtc(endDate) }),
  });
  const key: Record<string, unknown> = { websiteId: params.websiteId, ...query, modified };

  return useQuery<T>({
    queryKey: [`websites:${path}`, key],
    queryFn: () => get(`/websites/${params.websiteId}/${path}`, query),
    enabled: !!params.websiteId,
    placeholderData: getPlaceholder?.(key),
    ...options,
  });
}
