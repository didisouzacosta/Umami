import { useState } from 'react';
import { ChartTooltipCard } from '@/components/charts/ChartTooltip';
import { MapSkeleton } from '@/components/ds/Skeleton';
import { DotMap } from '@/components/metrics/DotMap';
import { WorldMap } from '@/components/metrics/WorldMap';
import styles from './galeria.module.css';

// Visitantes que dão as intensidades do quadro da L4.3.
const VISITORS = {
  BR: 4812,
  US: 2318,
  PT: 1231,
  AR: 770,
  DE: 599,
  GB: 522,
  MX: 416,
  ES: 352,
  FR: 294,
  CA: 240,
  CL: 192,
  CO: 170,
  IN: 131,
  IT: 96,
  JP: 96,
  AU: 81,
  PE: 67,
  UY: 67,
  NL: 54,
  AO: 43,
  PY: 43,
  MZ: 33,
  ZA: 33,
  CH: 24,
  PL: 17,
};
const ROWS = Object.entries(VISITORS).map(([x, y]) => ({ x, y }));

export function MapaSection() {
  return (
    <div className={styles.dotMap}>
      <DotMap values={VISITORS} label="Países" active="BR" />
      <div className={styles.dotMapTooltip}>
        <ChartTooltipCard title="Brasil" value="4.812 visitantes" color="var(--zen-primary)" />
      </div>
    </div>
  );
}

export function MapaCompactoSection() {
  return (
    <div className={styles.dotMapPhone}>
      <DotMap values={VISITORS} label="Países" />
    </div>
  );
}

export function MapaCarregandoSection() {
  return (
    <div className={styles.dotMapSkeleton}>
      <MapSkeleton />
    </div>
  );
}

// O mapa de verdade, com o ponteiro, e sem dados.
export function MapaAoVivoSection() {
  const [isEmpty, setIsEmpty] = useState(false);

  return (
    <div className={styles.dotMap}>
      <label>
        <input
          type="checkbox"
          checked={isEmpty}
          onChange={event => setIsEmpty(event.target.checked)}
        />{' '}
        Sem dados
      </label>
      <WorldMap data={isEmpty ? [] : ROWS} />
    </div>
  );
}
