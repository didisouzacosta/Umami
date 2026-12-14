import { ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import { useMessages, useNavigation } from '@/components/hooks';
import { getUnitConfig } from '@/lib/charts';
import { DATE_RANGE_CONFIG, DEFAULT_DATE_RANGE_VALUE } from '@/lib/constants';
import { getItem } from '@/lib/storage';

export function UnitFilter() {
  const { t, labels } = useMessages();
  const { router, query, updateParams } = useNavigation();
  const config = getUnitConfig(
    query.date || getItem(DATE_RANGE_CONFIG) || DEFAULT_DATE_RANGE_VALUE,
  );

  if (!config) {
    return null;
  }

  const handleChange = ([unit]: string[]) => {
    // Clicar na unidade já escolhida devolve uma lista vazia.
    if (unit) {
      router.push(updateParams({ unit }));
    }
  };

  return (
    <ToggleGroup value={[query.unit ?? config.defaultUnit]} onChange={handleChange}>
      {config.units.map(unit => (
        <ToggleGroupItem key={unit} id={unit}>
          {t(labels[unit])}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
