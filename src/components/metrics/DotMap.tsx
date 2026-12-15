import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import { useMessages } from '@/components/hooks';
import { getMapOpacity } from '@/lib/colors';
import { findCountryAt, MAP_GRID, MAP_HEIGHT, MAP_ORIGIN, MAP_WIDTH } from '@/lib/world-map';
import { WORLD_MAP } from '@/lib/world-map-data';
import styles from './DotMap.module.css';

// Metade do toque mínimo de 24 px: no celular o ponto tem pouco mais de 1 px.
const TOUCH_RADIUS = 12;
const SCALE = [0, 0.15, 0.4, 0.7, 1];

const share = (opacity: number) =>
  ({ '--map-share': `${Math.round(opacity * 1000) / 10}%` }) as CSSProperties;

export interface DotMapProps {
  /** Visitantes por código de país. */
  values: Record<string, number>;
  /** O que o leitor de tela lê no lugar do desenho. */
  label: string;
  active?: string;
  onActiveChange?: (code?: string) => void;
  /** Desenho por cima dos pontos, nas medidas do mapa. */
  children?: ReactNode;
  /** Camada em HTML por cima do mapa, do mesmo tamanho dele (os marcadores online). */
  overlay?: ReactNode;
  /** Troca a legenda "Menos / Mais". */
  legend?: ReactNode;
}

export function DotMap({
  values,
  label,
  active,
  onActiveChange,
  children,
  overlay,
  legend,
}: DotMapProps) {
  const { t, labels } = useMessages();
  const max = Math.max(0, ...Object.keys(WORLD_MAP).map(code => values[code] ?? 0));

  const handlePoint = (event: PointerEvent<SVGSVGElement>) => {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;

    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const radius = event.pointerType === 'mouse' ? MAP_GRID : TOUCH_RADIUS / matrix.a;
    onActiveChange?.(findCountryAt(point.x, point.y, Math.max(MAP_GRID, radius)));
  };

  const svg = (
    <svg
      className={styles.svg}
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="img"
      aria-label={label}
      onPointerDown={handlePoint}
      onPointerMove={event => event.pointerType === 'mouse' && handlePoint(event)}
      // O dedo sai da tela no fim do toque, e o tooltip fica.
      onPointerLeave={event => event.pointerType === 'mouse' && onActiveChange?.()}
      onPointerCancel={() => onActiveChange?.()}
    >
      <g transform={`translate(${MAP_ORIGIN}) scale(${MAP_GRID})`}>
        {Object.entries(WORLD_MAP).map(([code, { d }]) => (
          <path
            key={code}
            d={d}
            className={styles.country}
            data-active={code === active || undefined}
            style={values[code] ? share(getMapOpacity(values[code], max)) : undefined}
          />
        ))}
      </g>
      {children}
    </svg>
  );

  return (
    <div className={styles.map}>
      {overlay ? (
        <div className={styles.canvas}>
          {svg}
          {overlay}
        </div>
      ) : (
        svg
      )}
      {legend ?? (
        <div className={styles.legend} aria-hidden="true">
          {t(labels.scaleLess)}
          <div className={styles.scale}>
            {SCALE.map(opacity => (
              <span key={opacity} style={share(opacity)} />
            ))}
          </div>
          {t(labels.scaleMore)}
        </div>
      )}
    </div>
  );
}
