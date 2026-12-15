import { Button, Column } from '@umami/react-zen';
import { useEffect, useRef, useState } from 'react';
import { IconLabel } from '@/components/common/IconLabel';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { ModalFooter } from '@/components/ds/Modal';
import { useMessages, useModified } from '@/components/hooks';
import { Check, Plus } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';
import { COPIED_DURATION, getCopyButton } from '@/lib/tracking-code';
import { useTrackingCode } from './[websiteId]/settings/WebsiteTrackingCode';
import styles from './WebsiteAddButton.module.css';
import { WebsiteAddForm } from './WebsiteAddForm';

type CreatedWebsite = { id: string; name: string };

/**
 * "Adicionar site" (L7.1): depois de salvar, o mesmo modal mostra o código de rastreamento, para
 * todo mundo e sem toast. Só fecha no "Fechar" ou no ×.
 *
 * A lista atualiza quando o modal fecha: no estado vazio, este botão é o do "Adicione seu primeiro
 * site", e o primeiro site na lista o tiraria da tela, com o código junto.
 */
export function WebsiteAddButton({ teamId, onSave }: { teamId: string; onSave?: () => void }) {
  const { t, labels } = useMessages();
  const { touch } = useModified();
  const [isOpen, setIsOpen] = useState(false);
  const [createdWebsite, setCreatedWebsite] = useState<CreatedWebsite | null>(null);
  const refresh = useRef<(() => void) | null>(null);

  refresh.current = createdWebsite
    ? () => {
        touch('websites');
        onSave?.();
      }
    : null;

  // Se a tela sai com o código aberto, a lista ainda fica sabendo do site novo.
  useEffect(() => () => refresh.current?.(), []);

  const handleSave = async (website: CreatedWebsite) => {
    setCreatedWebsite(website);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);

    if (!open) {
      refresh.current?.();
      refresh.current = null;
      setCreatedWebsite(null);
    }
  };

  return (
    <>
      <Button onPress={() => handleOpenChange(true)} variant="primary">
        <IconLabel icon={<Plus />} label={t(labels.addWebsite)} />
      </Button>
      <DialogButton
        title={createdWebsite ? t(labels.trackingCode) : t(labels.addWebsite)}
        size={createdWebsite ? 'M' : 'P'}
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        {({ close }) =>
          createdWebsite ? (
            <TrackingCodeStep website={createdWebsite} onClose={close} />
          ) : (
            <WebsiteAddForm
              teamId={teamId}
              onSave={handleSave}
              onClose={close}
              closeOnSave={false}
            />
          )
        }
      </DialogButton>
    </>
  );
}

function TrackingCodeStep({ website, onClose }: { website: CreatedWebsite; onClose: () => void }) {
  const { t, labels, messages } = useMessages();
  const code = useTrackingCode(website.id);
  const [isCopied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  const copyButton = getCopyButton(isCopied, { copy: t(labels.copy), copied: t(labels.copied) });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Sem permissão ou fora de HTTPS: o código continua selecionável no bloco.
      return;
    }

    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_DURATION);
  };

  // 16 entre o texto e o código; os 24 até os botões vêm do corpo (12) e do rodapé (12).
  return (
    <>
      <Column gap="4">
        <p className={styles.description}>{t(messages.websiteAdded, { name: website.name })}</p>
        <CodeBlock caption={t(labels.html)} code={code} />
      </Column>
      <ModalFooter>
        <Button onPress={onClose}>{t(labels.close)}</Button>
        <Button variant="primary" onPress={handleCopy}>
          {/* "Copiado" também é anunciado pelo leitor de tela. */}
          <span aria-live="polite">
            {copyButton.showCheck ? (
              <IconLabel icon={<Check />} label={copyButton.label} />
            ) : (
              copyButton.label
            )}
          </span>
        </Button>
      </ModalFooter>
    </>
  );
}
