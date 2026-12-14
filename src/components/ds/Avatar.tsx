import { getInitials } from '@/lib/avatar';
import styles from './Avatar.module.css';

export interface AvatarProps {
  name: string;
  /** Redondo para pessoa, quadrado para site. */
  shape?: 'round' | 'square';
  size?: 20 | 24 | 32;
}

// Iniciais sobre accent-subtle (L1.4). Decorativo: o nome sempre aparece ao lado.
export function Avatar({ name, shape = 'round', size = 32 }: AvatarProps) {
  return (
    <span className={styles.avatar} data-shape={shape} data-size={size} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
