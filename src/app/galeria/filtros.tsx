import { Button, Icon } from '@umami/react-zen';
import { FilterChip, FilterChipAction, FilterChipBar } from '@/components/ds/FilterChip';
import { Bookmark, X } from '@/components/icons';
import styles from './galeria.module.css';

const noop = () => {};

const CHIPS = [
  { label: 'País', operator: 'É igual a', value: 'Brasil' },
  { label: 'Navegador', operator: 'É igual a', value: 'Chrome' },
  { label: 'Caminho', operator: 'Contém', value: '/blog' },
];

const ACTIONS = (
  <>
    <FilterChipAction label="Salvar segmento" icon={<Bookmark />} onPress={noop} />
    <FilterChipAction label="Limpar tudo" icon={<X />} onPress={noop} />
  </>
);

// O hover no × do segundo e no "Salvar segmento", com a dica parada, como no quadro.
export function ChipsSection() {
  return (
    <div className={styles.filterChips}>
      <FilterChipBar
        actions={
          <>
            <Button variant="quiet" size="icon-sm" data-state="hover" aria-label="Salvar segmento">
              <Icon>
                <Bookmark />
              </Icon>
            </Button>
            <FilterChipAction label="Limpar tudo" icon={<X />} onPress={noop} />
          </>
        }
      >
        {CHIPS.map(chip => (
          <FilterChip
            key={chip.label}
            {...chip}
            data-state={chip.label === 'Navegador' ? 'hover' : undefined}
            onRemove={noop}
          />
        ))}
        <FilterChip label="Segmento" operator="·" value="Clientes recorrentes" onRemove={noop} />
      </FilterChipBar>
      <div data-slot="tooltip">Salvar segmento</div>
    </div>
  );
}

export function ChipsNoCelularSection() {
  return (
    <div className={styles.filterChipsPhone}>
      <FilterChipBar actions={ACTIONS}>
        {CHIPS.map(chip => (
          <FilterChip key={chip.label} {...chip} onRemove={noop} />
        ))}
      </FilterChipBar>
    </div>
  );
}

const LONG = '/produtos/categoria-de-nome-bem-comprido/item-de-exemplo'.repeat(3);

const LONG_CHIPS = [
  { label: 'Caminho', operator: 'É igual a', value: LONG },
  { label: 'Dados da sessão: plano', operator: 'É igual a', value: 'anual' },
  { label: `Dados da sessão: ${LONG}`, operator: 'Não contém', value: '5' },
];

export function ChipsLongosSection() {
  const chips = [
    ...LONG_CHIPS.map(chip => <FilterChip key={chip.label} {...chip} onRemove={noop} />),
    <FilterChip key="bounce" label="Excluir rejeição" onRemove={noop} />,
  ];

  return (
    <>
      <FilterChipBar actions={ACTIONS}>{chips}</FilterChipBar>
      <div className={styles.filterChipsPhone}>
        <FilterChipBar actions={ACTIONS}>{chips}</FilterChipBar>
      </div>
    </>
  );
}
