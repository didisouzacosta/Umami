import { Button, type ButtonProps, Icon } from '@umami/react-zen';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from '@/components/icons';

export function CopyButton({
  value,
  label = 'Copy',
  size,
}: {
  value: string;
  label?: string;
  size?: ButtonProps['size'];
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
      <Icon size="sm">{copied ? <Check /> : <Copy />}</Icon>
    </Button>
  );
}
