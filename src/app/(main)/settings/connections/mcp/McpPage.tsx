'use client';
import { Column } from '@umami/react-zen';
import { PageBody } from '@/components/common/PageBody';
import { PageHeader } from '@/components/common/PageHeader';
import { useConfig, useMessages } from '@/components/hooks';

export function McpPage() {
  const { t, labels } = useMessages();
  const { cloudMode } = useConfig();

  if (cloudMode) {
    return null;
  }

  return (
    <PageBody>
      <Column gap="6">
        <PageHeader title={t(labels.mcp)} />
      </Column>
    </PageBody>
  );
}
