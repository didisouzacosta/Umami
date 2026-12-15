import { Heading } from '@umami/react-zen';
import { Plus } from 'lucide-react';
import { LoadingPanel } from '@/components/common/LoadingPanel';
import { Panel } from '@/components/common/Panel';
import { useMessages, useWebsiteSharesQuery } from '@/components/hooks';
import { DialogButton } from '@/components/input/DialogButton';
import { SharesEmpty } from '@/components/share/SharedSharesTable';
import { ShareEditForm } from './ShareEditForm';
import { SharesTable } from './SharesTable';
import styles from './WebsiteShareForm.module.css';

export interface WebsiteShareFormProps {
  websiteId: string;
}

// Cartão "Compartilhar" (L7.2 e L7.3): a descrição do Access, "Adicionar" no cabeçalho e a lista de
// links, ou a área vazia. O cabeçalho é do cartão, e não do `Panel`: em 375 a descrição desce para a
// largura toda, abaixo do botão.
export function WebsiteShareForm({ websiteId }: WebsiteShareFormProps) {
  const { t, labels, messages } = useMessages();
  const { data, error, isLoading } = useWebsiteSharesQuery({ websiteId });

  const shares = data?.data || [];
  const hasShares = shares.length > 0;

  return (
    <Panel data-test="panel-share">
      <div className={styles.header}>
        <Heading className={styles.title}>{t(labels.share)}</Heading>
        <p className={styles.description}>{t(messages.shareDescription)}</p>
        <div className={styles.tools}>
          <DialogButton
            icon={<Plus size={16} />}
            label={t(labels.add)}
            title={t(labels.share)}
            variant="outline"
            size="M"
            fillPhone
          >
            {({ close }) => <ShareEditForm websiteId={websiteId} onClose={close} />}
          </DialogButton>
        </div>
      </div>
      <LoadingPanel data={data} isLoading={isLoading} error={error}>
        {hasShares ? (
          <SharesTable data={shares} />
        ) : (
          <SharesEmpty>{t(messages.noSharesYet)}</SharesEmpty>
        )}
      </LoadingPanel>
    </Panel>
  );
}
