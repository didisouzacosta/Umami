import { useDateRange } from '@/components/hooks/useDateRange';
import { useMessages } from '@/components/hooks/useMessages';
import { useShownValue } from '@/components/hooks/useShownValue';
import { useTimezone } from '@/components/hooks/useTimezone';
import { getComparisonLabel } from '@/lib/change';

/**
 * A variação dos cartões e a legenda dela, sempre a dos números na tela: enquanto o período novo
 * não chega (`isPlaceholderData`), vale a comparação do anterior.
 */
export function useMetricsComparison({
  compare = 'prev',
  isPlaceholderData = false,
}: {
  compare?: string;
  isPlaceholderData?: boolean;
}) {
  const { timezone } = useTimezone();
  const { isAllTime, hasComparison } = useDateRange({ timezone });
  const { t, labels } = useMessages();
  const shown = useShownValue(!isAllTime && hasComparison ? compare : undefined, isPlaceholderData);
  const label = getComparisonLabel(shown);

  return { showChange: !!shown, changeLabel: label && t(labels[label]) };
}
