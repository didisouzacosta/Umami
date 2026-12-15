import { useState } from 'react';
import { Favicon, getHostName } from '@/components/common/Favicon';
import { useConfig } from '@/components/hooks';
import { getSiteInitial, showSiteInitial } from '@/lib/websites';
import styles from './SiteIcon.module.css';

export interface SiteIconProps {
  name?: string;
  domain?: string;
  /** `large`: 32 px, no cartão de site. `xlarge`: 40 px, no cabeçalho das configurações do site. */
  size?: 'medium' | 'large' | 'xlarge';
}

// Quadradinho do site (L7.1): o favicon e, quando ele não vem (modo privado, sem domínio ou imagem
// com erro), a inicial do nome. Decorativo: o nome sempre aparece ao lado.
const SIZE_CLASS = { medium: undefined, large: styles.large, xlarge: styles.xlarge };

export function SiteIcon({ name, domain, size = 'medium' }: SiteIconProps) {
  const config = useConfig();
  const [failed, setFailed] = useState<string | null>(null);
  const showInitial = showSiteInitial({
    // Sem host o Favicon não desenha nada: vale a inicial.
    domain: domain ? (getHostName(domain) ?? '') : '',
    privateMode: config?.privateMode,
    failed: failed === domain,
  });

  return (
    <span className={[styles.icon, SIZE_CLASS[size]].filter(Boolean).join(' ')} aria-hidden="true">
      {showInitial ? (
        getSiteInitial(name)
      ) : (
        <Favicon domain={domain} onError={() => setFailed(domain ?? null)} />
      )}
    </span>
  );
}
