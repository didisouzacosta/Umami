import type { CSSProperties } from 'react';
import { useMessages } from '@/components/hooks';
import Logo from '@/components/svg/Logo';
import { AUTH_PANEL_WIDTH, AUTH_WAVES, getDotAngles } from '@/lib/auth-panel';
import styles from './AuthPanel.module.css';

// As maiores primeiro: a do centro fica por cima.
const WAVES = [...AUTH_WAVES].reverse();

/**
 * Painel de autenticação (L6): a marca, a frase e as ondas com as bolinhas das visitas. Fica à esquerda
 * do formulário, na tela dividida do desktop; quem decide onde e a partir de que largura ele aparece é a
 * moldura da tela. Ocupa a altura do pai. Anima só com CSS e para com `prefers-reduced-motion`.
 */
export function AuthPanel({ className }: { className?: string }) {
  const { t, messages } = useMessages();

  return (
    <div className={[styles.panel, className].filter(Boolean).join(' ')}>
      <div className={styles.drawing} aria-hidden="true">
        {WAVES.map(wave => (
          <div
            key={wave.size}
            className={styles.wave}
            style={
              {
                '--size': wave.size / AUTH_PANEL_WIDTH,
                '--opacity': wave.opacity,
                '--delay': `${wave.delay}s`,
                '--grow': wave.grow,
              } as CSSProperties
            }
          >
            <span className={styles.disc} />
            {wave.dots && (
              <span
                className={styles.orbit}
                style={{ '--turn': `${wave.dots.turn}s` } as CSSProperties}
              >
                {getDotAngles(wave).map(angle => (
                  <span
                    key={angle}
                    className={styles.dot}
                    style={
                      {
                        '--angle': `${angle}deg`,
                        '--dot': (wave.dots?.size ?? 0) / AUTH_PANEL_WIDTH,
                      } as CSSProperties
                    }
                  />
                ))}
              </span>
            )}
          </div>
        ))}
      </div>
      {/* A marca não passa por tradução. */}
      <div className={styles.brand}>
        <Logo className={styles.logo} aria-hidden="true" />
        umami
      </div>
      <p className={styles.phrase}>
        <span>{t(messages.authPanelUnderstand)}</span>
        <span>{t(messages.authPanelRespect)}</span>
      </p>
    </div>
  );
}
