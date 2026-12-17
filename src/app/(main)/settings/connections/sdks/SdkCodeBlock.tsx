import type { ReactNode } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { useMessages } from '@/components/hooks';
import styles from './SdksPage.module.css';

/** Bloco de código com o botão de copiar no cabeçalho, como em todos os cartões da L12.2. */
export function SdkCodeBlock({ caption, code }: { caption: ReactNode; code: string }) {
  const { t, labels } = useMessages();

  return (
    <CodeBlock
      caption={caption}
      code={code}
      action={
        <span className={styles.codeAction}>
          <CopyButton value={code} label={t(labels.copy)} size="icon-xs" tone="success" />
        </span>
      }
    />
  );
}
