import { Button, type ButtonProps, Icon } from '@umami/react-zen';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from '@/components/icons';
import styles from './CopyButton.module.css';

export function CopyButton({
  value,
  label = 'Copy',
  size,
  tone = 'neutral',
}: {
  value: string;
  label?: string;
  size?: ButtonProps['size'];
  /** `success`: o check do "copiado" na cor de sucesso (L12). Sem a prop, o botão fica como sempre foi. */
  tone?: 'neutral' | 'success';
}) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!navigator?.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Sem permissão ou fora de HTTPS: o texto continua selecionável na tela.
      return;
    }

    setCopied(true);

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <Button variant="quiet" size={size} onPress={handleCopy} aria-label={label}>
      <Icon size="sm" className={copied && tone === 'success' ? styles.success : undefined}>
        {copied ? <Check /> : <Copy />}
      </Icon>
    </Button>
  );
}
