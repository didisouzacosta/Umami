import { Button, Checkbox, Icon, ListItem, Select, TextField } from '@umami/react-zen';
import { useState } from 'react';
import { FilterChip, FilterChipAction, FilterChipBar } from '@/components/ds/FilterChip';
import { FilterFields, FilterRow } from '@/components/ds/FilterFields';
import { ModalCloseButton, ModalFooter, ModalPanel } from '@/components/ds/Modal';
import { Bookmark, X } from '@/components/icons';
import { FilterTabs } from '@/components/input/FilterTabs';
import tabsStyles from '@/components/input/FilterTabs.module.css';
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

const FIELD_GROUPS = [
  { key: 'url', label: 'URL', items: ['Caminho', 'Consulta', 'Título da página'] },
  { key: 'sources', label: 'Fontes', items: ['Referência'] },
  { key: 'location', label: 'Localização', items: ['País', 'Estado', 'Cidade'] },
  { key: 'environment', label: 'Ambiente', items: ['Navegador', 'Sistema operacional'] },
].map(group => ({ ...group, items: group.items.map(id => ({ id, label: id })) }));

const TABS = ['Campos', 'Segmentos', 'Coortes', 'Dados do evento', 'Dados da sessão'];

// Os textos são os do quadro. "Adicionar" e "remover" funcionam, para experimentar a rolagem.
function ModalDeFiltros({ fields, isPhone }: { fields: string[]; isPhone?: boolean }) {
  const [rows, setRows] = useState(() =>
    fields.map((label, id) => {
      const { operator, value } = CHIPS.find(chip => chip.label === label);
      return { id, label, operator, value };
    }),
  );

  const handleAdd = (label: string) =>
    setRows(rows =>
      rows.concat({
        id: Math.max(-1, ...rows.map(({ id }) => id)) + 1,
        label,
        operator: 'É igual a',
        value: '',
      }),
    );

  const content = (
    <FilterFields groups={FIELD_GROUPS} onAdd={handleAdd} onMatchChange={noop}>
      {rows.map(({ id, label, operator, value }) => (
        <FilterRow
          key={id}
          label={label}
          onRemove={() => setRows(rows => rows.filter(row => row.id !== id))}
          operator={
            <Select defaultValue={operator} buttonProps={{ 'aria-label': label }}>
              {['É igual a', 'Contém'].map(name => (
                <ListItem key={name} id={name}>
                  {name}
                </ListItem>
              ))}
            </Select>
          }
          value={<TextField aria-label={label} defaultValue={value} />}
        />
      ))}
    </FilterFields>
  );

  return (
    <ModalPanel
      heading={<h2>Filtros</h2>}
      closeButton={<ModalCloseButton />}
      shape={isPhone ? 'fullscreen' : 'center'}
      isCompact={isPhone}
      headerAction={<Checkbox>Excluir rejeição</Checkbox>}
      bodyClassName={tabsStyles.body}
    >
      <FilterTabs tabs={TABS.map(id => ({ id, label: id, content }))} isPhone={!!isPhone} />
      <ModalFooter start={<Button variant="quiet">Redefinir</Button>}>
        <Button variant="outline">Cancelar</Button>
        <Button variant="primary">Aplicar</Button>
      </ModalFooter>
    </ModalPanel>
  );
}

const FRAME_FIELDS = ['País', 'Navegador', 'Caminho'];

export function ModalDeFiltrosSection() {
  return (
    <div className={styles.filterModal}>
      <ModalDeFiltros fields={FRAME_FIELDS} />
    </div>
  );
}

export function ModalDeFiltrosNoCelularSection() {
  return (
    <div className={styles.filterModalPhone}>
      <ModalDeFiltros fields={['País', 'Caminho']} isPhone />
    </div>
  );
}

// Com muitos filtros, só o corpo rola: o cabeçalho e o rodapé continuam à vista.
export function ModalDeFiltrosCheioSection() {
  const fields = Array.from({ length: 12 }, (_, index) => FRAME_FIELDS[index % 3]);

  return (
    <div className={styles.modals}>
      <div className={styles.filterModal}>
        <ModalDeFiltros fields={fields} />
      </div>
      <div className={styles.filterModalPhone}>
        <ModalDeFiltros fields={fields} isPhone />
      </div>
    </div>
  );
}
