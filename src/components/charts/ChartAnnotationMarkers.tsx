import { Button, Tooltip, TooltipTrigger } from '@umami/react-zen';
import { isSameDay } from 'date-fns';
import { useLocale, useMessages } from '@/components/hooks';
import { formatDate } from '@/lib/date';
import styles from './ChartAnnotationMarkers.module.css';

const MAX_TOOLTIP_ANNOTATIONS = 3;

export interface ChartAnnotation {
  id: string;
  date: Date;
  markerDate?: Date;
  label: string;
  allDay?: boolean;
  isClickable?: boolean;
  isGroupClickable?: boolean;
}

export interface AnnotationMarker {
  annotations: ChartAnnotation[];
  x: number;
  y: number;
}

export function formatAnnotationDate(annotation: ChartAnnotation, locale: string) {
  return formatDate(annotation.date, annotation.allDay === false ? 'PP p' : 'PP', locale);
}

export function ChartAnnotationMarkers({
  markers,
  onClick,
  onMoreClick,
}: {
  markers: AnnotationMarker[];
  onClick?: (annotations: ChartAnnotation[]) => void;
  onMoreClick?: (annotations: ChartAnnotation[]) => void;
}) {
  const { locale } = useLocale();
  const { t, labels } = useMessages();

  return (
    <>
      {markers.map(({ annotations, x, y }) => {
        const [first] = annotations;
        const hasOneDate = annotations.every(annotation => isSameDay(annotation.date, first.date));
        const isClickable =
          !!onClick &&
          (hasOneDate
            ? first.isClickable !== false
            : annotations.every(annotation => annotation.isGroupClickable === true));
        const visibleAnnotations = annotations.slice(0, MAX_TOOLTIP_ANNOTATIONS);

        return (
          <TooltipTrigger key={first.id} delay={0}>
            <button
              type="button"
              className={styles.marker}
              data-grouped={annotations.length > 1 ? '' : undefined}
              style={{ left: x, top: y, cursor: isClickable ? 'pointer' : 'default' }}
              aria-label={annotations.map(({ label }) => label).join(', ')}
              onClick={isClickable ? () => onClick?.(annotations) : undefined}
            >
              {annotations.length > 1 && annotations.length}
            </button>
            <Tooltip placement="top" className={styles.tooltip}>
              <div className={styles.note}>
                {visibleAnnotations.map(annotation => (
                  <div key={annotation.id} className={styles.entry}>
                    <div className={styles.date}>{formatAnnotationDate(annotation, locale)}</div>
                    <div className={annotations.length === 1 ? styles.noteFull : styles.noteText}>
                      {annotation.label}
                    </div>
                  </div>
                ))}
                {onMoreClick && (
                  <Button
                    variant="quiet"
                    size="sm"
                    className={styles.moreButton}
                    onPress={() => onMoreClick(annotations)}
                  >
                    {t(labels.view)}
                  </Button>
                )}
              </div>
            </Tooltip>
          </TooltipTrigger>
        );
      })}
    </>
  );
}
