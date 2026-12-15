import { List, ListItem, ListSeparator } from '@umami/react-zen';
import { Fragment, useState } from 'react';
import { Calendar } from '@/components/ds/Calendar';
import { ModalCloseButton, ModalPanel } from '@/components/ds/Modal';
import { DateFilter } from '@/components/input/DateFilter';
import listStyles from '@/components/input/DateFilter.module.css';
import { MonthSelect } from '@/components/input/MonthSelect';
import { PeriodCompare, PeriodGroup } from '@/components/input/WebsiteDateFilter';
import { DatePickerForm } from '@/components/metrics/DatePickerForm';
import { getDateRangeValue } from '@/lib/date';
import { getPeriodArrows } from '@/lib/period';
import styles from './galeria.module.css';

const FUSO = 'GMT−3';
const INTERVALO = getDateRangeValue(new Date(2026, 10, 24), new Date(2026, 11, 9));
const PASSADO = new Date(2026, 0, 1);
const FUTURO = new Date(2100, 0, 1);

function Periodo({
  value,
  fuso = FUSO,
  isLast,
}: {
  value: string;
  fuso?: string;
  isLast?: boolean;
}) {
  const [date, setDate] = useState(value);
  const arrows = getPeriodArrows({ value: date, endDate: isLast ? FUTURO : PASSADO });

  return (
    <PeriodGroup arrows={arrows.isVisible ? arrows : undefined}>
      {anchor => (
        <DateFilter
          isGrouped
          value={date}
          timezone={fuso}
          onChange={setDate}
          showAllTime
          popoverProps={{ anchor }}
        />
      )}
    </PeriodGroup>
  );
}

// A lista parada, com o hover do quadro; a que abre de verdade está em `PeriodoNaTela`.
const LISTA = [
  ['Hoje', 'Últimas 24 horas'],
  ['Esta semana', 'Últimos 7 dias'],
  ['Este mês', 'Últimos 30 dias', 'Últimos 90 dias', 'Este ano'],
  ['Últimos 6 meses', 'Últimos 12 meses'],
  ['Todos os períodos'],
  ['Período personalizado'],
];

function ListaDePeriodos() {
  return (
    <div className={listStyles.list}>
      <div data-slot="select-content" className={styles.periodList}>
        <List value={['Últimos 7 dias']}>
          {LISTA.map((grupo, index) => (
            <Fragment key={grupo[0]}>
              {index > 0 && <ListSeparator />}
              {grupo.map(nome => (
                <ListItem
                  key={nome}
                  id={nome}
                  data-highlighted={nome === 'Últimos 30 dias' ? '' : undefined}
                >
                  {nome}
                </ListItem>
              ))}
            </Fragment>
          ))}
        </List>
      </div>
    </div>
  );
}

export function PeriodoSection() {
  return (
    <div className={styles.periods}>
      <div>
        <Periodo value="7day" />
      </div>
      <div data-state="hover">
        <Periodo value="0day" isLast />
      </div>
      <div>
        <Periodo value={INTERVALO} />
      </div>
      <div className={listStyles.controls}>
        <Periodo value="7day" />
        <PeriodCompare value="prev" />
      </div>
      <div data-state="hover">
        <Periodo value="7day" />
      </div>
      <ListaDePeriodos />
    </div>
  );
}

// Na largura toda do celular, como na tela da L8.1.
export function PeriodoCompactoSection() {
  return (
    <div className={styles.periodPhone}>
      <Periodo value="24hour" />
    </div>
  );
}

export function PeriodoNaTelaSection() {
  return (
    <div className={styles.periodSamples}>
      {['311px', '240px', '200px', '160px'].map(width => (
        <div key={width} style={{ width }}>
          <Periodo value="7day" />
          <Periodo value={INTERVALO} fuso="GMT+5:45" />
        </div>
      ))}
      <div>
        <MonthSelect date={new Date(2026, 10, 1)} onChange={undefined} />
      </div>
      <div>
        <DateFilter value="30day" onChange={() => {}} />
        <DateFilter value={INTERVALO} onChange={() => {}} />
      </div>
    </div>
  );
}

// No quadro, hoje é 11 de dezembro de 2026 e os dias seguintes ficam apagados.
const HOJE = new Date(2026, 11, 11);

export function CalendarioSection() {
  return (
    <div data-state="hover" className={styles.calendarDay}>
      <Calendar
        today={HOJE}
        value={new Date(2026, 11, 4)}
        maxValue={new Date(2027, 5, 11)}
        onChange={() => {}}
      />
    </div>
  );
}

function PeriodoPersonalizado({ isPhone }: { isPhone?: boolean }) {
  return (
    <ModalPanel
      heading={<h2>Período personalizado</h2>}
      closeButton={<ModalCloseButton />}
      shape={isPhone ? 'fullscreen' : 'center'}
      isCompact={isPhone}
    >
      <DatePickerForm
        today={HOJE}
        startDate={new Date(2026, 10, 24)}
        endDate={new Date(2026, 11, 9)}
        onChange={() => {}}
        onClose={() => {}}
      />
    </ModalPanel>
  );
}

export function PeriodoPersonalizadoSection() {
  return (
    <div className={styles.modalM}>
      <PeriodoPersonalizado />
    </div>
  );
}

// Num monitor, o formulário continua com dois meses: a forma do celular só aparece numa tela estreita.
export function PeriodoPersonalizadoNoCelularSection() {
  return (
    <div className={`${styles.modalPhone} ${styles.periodScreen}`}>
      <PeriodoPersonalizado isPhone />
    </div>
  );
}
