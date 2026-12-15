import { Button } from '@umami/react-zen';
import { formatInTimeZone } from 'date-fns-tz';
import { useState } from 'react';
import { Avatar } from '@/components/common/Avatar';
import { Empty } from '@/components/common/Empty';
import { useCountryNames, useLocale, useMessages, useTimezone } from '@/components/hooks';
import { useFormat } from '@/components/hooks/useFormat';
import { ChevronDown, ChevronRight } from '@/components/icons';
import {
  getElapsed,
  groupOnlineByCity,
  type OnlineEvent,
  type OnlineVisitor,
  toTime,
} from '@/lib/online';
import styles from './OnlinePanel.module.css';

export interface OnlinePanelProps {
  /** Quem está online, de `getOnlineVisitors`. */
  visitors: OnlineVisitor[];
  /** A hora dos dados (`timestamp` do tempo real), para o "há 12 s". */
  now: number;
  /** O país escolhido no mapa; sem ele, todos. */
  country?: string;
  onCountryChange?: (code?: string) => void;
  /** "Ver sessão": abre o modal de sessão que já existe. */
  onOpenSession?: (sessionId: string) => void;
  /** Visitante aberto de início (galeria). */
  defaultOpen?: string;
}

/**
 * Online agora (E0.6.10): quem está online, por cidade. Cada visitante abre a linha do tempo dos
 * eventos dele e o botão "Ver sessão".
 */
export function OnlinePanel({
  visitors,
  now,
  country,
  onCountryChange,
  onOpenSession,
  defaultOpen,
}: OnlinePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { locale } = useLocale();
  const { t, labels, messages } = useMessages();
  const { countryNames } = useCountryNames(locale);
  const { formatCity } = useFormat();

  const groups = groupOnlineByCity(visitors, country);
  const count = groups.reduce((sum, group) => sum + group.visitors.length, 0);
  const cities = groups.filter(group => group.city).length;
  const title = country ? countryNames[country] || t(labels.unknown) : t(labels.allCountries);

  const getCity = ({ city, country: code }: { city: string; country: string }) => {
    if (!city) return t(labels.unknown);
    return country ? city : formatCity(city, code);
  };

  return (
    <section className={styles.panel} aria-label={t(labels.onlineNow)}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.summary}>{t(messages.onlineSummary, { count, cities })}</p>
        </div>
        {country && (
          <Button variant="quiet" size="sm" onPress={() => onCountryChange?.(undefined)}>
            {t(labels.allCountries)}
          </Button>
        )}
      </header>
      {count === 0 ? (
        <Empty message={t(messages.noOneOnline)} />
      ) : (
        <div className={styles.list}>
          {groups.map(group => (
            <section key={group.key} className={styles.group}>
              <h4 className={styles.city}>
                {getCity(group)} · {group.visitors.length.toLocaleString(locale)}
              </h4>
              <ul className={styles.visitors}>
                {group.visitors.map(visitor => (
                  <OnlineVisitorRow
                    key={visitor.sessionId}
                    visitor={visitor}
                    now={now}
                    isOpen={visitor.sessionId === open}
                    onToggle={() =>
                      setOpen(visitor.sessionId === open ? undefined : visitor.sessionId)
                    }
                    onOpenSession={onOpenSession}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

export interface OnlineVisitorRowProps {
  visitor: OnlineVisitor;
  now: number;
  isOpen?: boolean;
  onToggle?: () => void;
  onOpenSession?: (sessionId: string) => void;
  /** Aberta sem a linha do tempo (galeria). */
  showDetails?: boolean;
  /** Estado forçado na galeria (`hover`). */
  state?: string;
}

/** A linha de um visitante online: página atual, navegador, sistema, aparelho e há quanto tempo. */
export function OnlineVisitorRow({
  visitor,
  now,
  isOpen = false,
  onToggle,
  onOpenSession,
  showDetails = true,
  state,
}: OnlineVisitorRowProps) {
  const { locale } = useLocale();
  const { t, labels, messages } = useMessages();
  const { formatValue } = useFormat();
  const Chevron = isOpen ? ChevronDown : ChevronRight;
  const { value, unit } = getElapsed(visitor.lastAt, now);
  const elapsed = new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' });

  return (
    <li className={styles.visitor} data-open={isOpen || undefined}>
      <button
        type="button"
        className={styles.visitorButton}
        aria-expanded={isOpen}
        data-state={state}
        onClick={onToggle}
      >
        <Avatar seed={visitor.sessionId} size={28} />
        <span className={styles.visitorText}>
          <span className={styles.path}>{visitor.urlPath || '/'}</span>
          <span className={styles.meta}>
            {[
              formatValue(visitor.browser, 'browser'),
              formatValue(visitor.os, 'os'),
              formatValue(visitor.device, 'device'),
            ].join(' · ')}
          </span>
        </span>
        <span className={styles.elapsed}>
          {t(messages.timeAgo, { time: elapsed.format(value) })}
        </span>
        <Chevron className={styles.chevron} aria-hidden />
      </button>
      {isOpen && showDetails && (
        <div className={styles.details}>
          <Timeline events={visitor.events} />
          <Button variant="quiet" onPress={() => onOpenSession?.(visitor.sessionId)}>
            {t(labels.viewSession)}
          </Button>
        </div>
      )}
    </li>
  );
}

/** Os eventos da sessão nos últimos minutos; no painel estreito, sem a hora. */
export function Timeline({ events }: { events: OnlineEvent[] }) {
  const { t, labels } = useMessages();
  const { timezone } = useTimezone();
  const { dateLocale } = useLocale();

  return (
    <ol className={styles.timeline}>
      {events.map((event, index) => {
        const isEvent = event.__type === 'event' || !!event.eventName;

        return (
          <li key={`${index}-${String(event.createdAt)}`} className={styles.event}>
            <time className={styles.eventTime}>
              {formatInTimeZone(toTime(event.createdAt), timezone, 'pp', { locale: dateLocale })}
            </time>
            <span
              className={styles.eventDot}
              data-type={isEvent ? 'event' : 'pageview'}
              aria-hidden
            />
            <span className={styles.eventLabel}>
              {t(isEvent ? labels.triggeredEvent : labels.viewedPage)}
            </span>
            <span className={styles.eventValue}>{isEvent ? event.eventName : event.urlPath}</span>
          </li>
        );
      })}
    </ol>
  );
}
