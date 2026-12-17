import { ToggleGroup, ToggleGroupItem } from '@umami/react-zen';
import { useState } from 'react';
import { Alert } from '@/components/ds/Alert';
import { useMessages } from '@/components/hooks';
import { getKotlinExample, getSwiftExample, SDK_NAMES } from '@/lib/connections/sdks';
import { SdkCard } from './SdkCard';
import { SdkCodeBlock } from './SdkCodeBlock';

type AppLanguage = 'swift' | 'kotlin';

const EXAMPLES = { swift: getSwiftExample, kotlin: getKotlinExample };

/** Cartão "Apps iOS e Android": sem SDK oficial, o app manda `POST /api/send`. Swift aberto. */
export function SdkAppsCard({ websiteId, sendUrl }: { websiteId: string; sendUrl: string }) {
  const { t, labels, messages } = useMessages();
  const [language, setLanguage] = useState<AppLanguage>('swift');
  const title = t(labels.sdkApps);

  return (
    <SdkCard title={title} description={t(messages.sdkAppsDescription)} badge={SDK_NAMES.http}>
      <ToggleGroup
        aria-label={title}
        value={[language]}
        onChange={([next]) => {
          // Clicar no que já está escolhido devolve uma lista vazia.
          if (next) {
            setLanguage(next as AppLanguage);
          }
        }}
      >
        <ToggleGroupItem id="swift">{SDK_NAMES.swift}</ToggleGroupItem>
        <ToggleGroupItem id="kotlin">{SDK_NAMES.kotlin}</ToggleGroupItem>
      </ToggleGroup>
      <SdkCodeBlock
        caption={SDK_NAMES[language]}
        code={EXAMPLES[language]({ sendUrl, websiteId })}
      />
      <Alert
        variant="warning"
        title={t(messages.sdkUserAgentTitle)}
        description={t(messages.sdkUserAgentDescription)}
      />
    </SdkCard>
  );
}
