import { useMessages } from '@/components/hooks';
import { getAvatarColor } from '@/lib/avatar';

// Sessão: um círculo com a cor calculada a partir do ID. Pessoa e site usam o ds/Avatar.
export function Avatar({ seed, size = 128 }: { seed: string; size?: number }) {
  const { t, labels } = useMessages();

  return (
    <span
      role="img"
      aria-label={t(labels.session)}
      style={{
        display: 'block',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: getAvatarColor(seed),
      }}
    />
  );
}
