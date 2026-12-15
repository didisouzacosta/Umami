import { Badge, StatusLight, Tag, TagGroup } from '@umami/react-zen';
import { Avatar as SessionAvatar } from '@/components/common/Avatar';
import { Avatar } from '@/components/ds/Avatar';
import { OnlineIndicator } from '@/components/metrics/ActiveUsers';
import styles from './galeria.module.css';

const BADGES = [
  { variant: 'default', label: 'Rascunho' },
  { variant: 'primary', label: 'Novo' },
  { variant: 'success', label: 'Ativo' },
  { variant: 'warning', label: 'Pendente' },
  { variant: 'error', label: 'Falhou' },
  { variant: 'info', label: 'Beta' },
] as const;

export function SeloSection() {
  return (
    <div className={styles.badges}>
      {BADGES.map(({ variant, label }) => (
        <Badge key={variant} variant={variant}>
          {label}
        </Badge>
      ))}
    </div>
  );
}

export function TagSection() {
  return (
    <div className={styles.tags}>
      {['default', 'hover'].map(state => (
        <TagGroup key={state} data-state={state} onRemove={() => {}}>
          <Tag id={state}>campanha</Tag>
        </TagGroup>
      ))}
    </div>
  );
}

const LIGHTS = [
  { variant: 'success', label: 'Recebendo dados' },
  { variant: 'warning', label: 'Sem dados há 24 h' },
  { variant: 'error', label: 'Erro na coleta' },
  { variant: 'inactive', label: 'Pausado' },
  { variant: 'info', label: 'Verificando' },
] as const;

export function LuzDeStatusSection() {
  return (
    <div className={styles.lights}>
      {LIGHTS.map(({ variant, label }) => (
        <StatusLight key={variant} variant={variant}>
          {label}
        </StatusLight>
      ))}
    </div>
  );
}

const SIZES = [32, 24, 20] as const;

export function AvatarSection() {
  return (
    <div className={styles.avatars}>
      {SIZES.map(size => (
        <Avatar key={size} name="Ana Costa" size={size} />
      ))}
      {SIZES.map(size => (
        <Avatar key={size} name="Umami" shape="square" size={size} />
      ))}
    </div>
  );
}

// IDs falsos, para ver as 12 cores.
const SESSIONS = Array.from({ length: 24 }, (_, i) => `00000000-0000-4000-8000-${1000 + i}`);

export function AvatarDeSessaoSection() {
  return (
    <div className={styles.sessions}>
      {SESSIONS.map(id => (
        <SessionAvatar key={id} seed={id} size={32} />
      ))}
    </div>
  );
}

export function IndicadorOnlineSection({ state }: { state?: 'hover' }) {
  return (
    <div className={styles.online} data-state={state}>
      <OnlineIndicator count={12} href="#tempo-real" />
    </div>
  );
}

export function IndicadorOnlineNoCelularSection() {
  return (
    <div className={styles.onlinePhone}>
      <OnlineIndicator count={12} />
    </div>
  );
}
