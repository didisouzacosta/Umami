import { Checkbox, Switch, ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import styles from './galeria.module.css';

// Na ordem das colunas do quadro. `data-state` diz à comparação visual o que forçar.
const STATES = ['default', 'hover', 'focus', 'disabled'] as const;

const CHECKBOXES = [
  { name: 'off', label: 'Lembrar de mim', props: {} },
  { name: 'on', label: 'Lembrar de mim', props: { defaultSelected: true } },
  { name: 'mixed', label: 'Selecionar todos', props: { isIndeterminate: true } },
];

export function CheckboxSection() {
  return (
    <div className={styles.checkboxes}>
      {CHECKBOXES.flatMap(({ name, label, props }) =>
        STATES.map(state => (
          <div key={`${name}-${state}`} data-state={state}>
            <Checkbox {...props} isDisabled={state === 'disabled'}>
              {label}
            </Checkbox>
          </div>
        )),
      )}
    </div>
  );
}

export function SwitchSection() {
  return (
    <div className={styles.switches}>
      {[false, true].flatMap(isOn =>
        STATES.map(state => (
          <div key={`${isOn}-${state}`} data-state={state}>
            <Switch defaultSelected={isOn} isDisabled={state === 'disabled'}>
              Ignorar meu tráfego
            </Switch>
          </div>
        )),
      )}
    </div>
  );
}

const SEGMENTS = ['default', 'hover', 'selected', 'focus-visible', 'disabled'];

export function SegmentoSection() {
  return (
    <ToggleGroup defaultValue={['selected']} className={styles.segments}>
      {SEGMENTS.map(state => (
        <ToggleGroupItem
          key={state}
          id={state}
          data-state={state}
          isDisabled={state === 'disabled'}
        >
          Semana
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function SegmentadoSection() {
  return (
    <ToggleGroup defaultValue={['week']}>
      <ToggleGroupItem id="hour">Hora</ToggleGroupItem>
      <ToggleGroupItem id="day">Dia</ToggleGroupItem>
      <ToggleGroupItem id="week">Semana</ToggleGroupItem>
      <ToggleGroupItem id="month">Mês</ToggleGroupItem>
    </ToggleGroup>
  );
}
