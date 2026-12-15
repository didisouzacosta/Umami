import {
  CopyButton,
  Form,
  FormField,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  TextField,
} from '@umami/react-zen';
import { useState } from 'react';
import { Panel } from '@/components/common/Panel';
import { ModalFormButtons, ModalFormFields } from '@/components/ds/ModalForm';
import { useMessages, useUpdateQuery, useWebsite } from '@/components/hooks';
import { DOMAIN_REGEX } from '@/lib/constants';
import { getWebsiteUpdateData } from '@/lib/website-settings';
import styles from './WebsiteSettingsCards.module.css';

/** O ID do site, só leitura, em mono, com copiar. Recebe do `FormField` o `id` e o `value`. */
function SiteIdInput({
  value,
  id,
  copyLabel,
  'data-test': dataTest,
  'aria-describedby': describedBy,
}: {
  value?: string;
  id?: string;
  copyLabel: string;
  'data-test'?: string;
  'aria-describedby'?: string;
}) {
  return (
    <InputGroup>
      <InputGroupInput
        id={id}
        data-test={dataTest}
        className={styles.siteId}
        value={value ?? ''}
        aria-describedby={describedBy}
        readOnly
      />
      <InputGroupAddon align="inline-end">
        <CopyButton
          value={value ?? ''}
          aria-label={copyLabel}
          aria-disabled={!value}
          className="text-fg-muted hover:text-fg"
        />
      </InputGroupAddon>
    </InputGroup>
  );
}

export function WebsiteEditForm({ websiteId, onSave }: { websiteId: string; onSave?: () => void }) {
  const website = useWebsite();
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { mutateAsync, error, touch, toast } = useUpdateQuery(`/websites/${websiteId}`);
  const [isSending, setSending] = useState(false);

  const handleSubmit = async (data: any) => {
    setSending(true);
    try {
      await mutateAsync(getWebsiteUpdateData(data), {
        onSuccess: async () => {
          toast(t(messages.saved));
          touch('websites');
          touch(`website:${website.id}`);
          onSave?.();
        },
      });
    } catch {
      // O erro aparece no cartão pelo `error` do `useUpdateQuery`.
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel title={t(labels.websiteDetails)}>
      <Form
        className={styles.form}
        onSubmit={handleSubmit}
        error={getErrorMessage(error)}
        values={website}
      >
        <ModalFormFields isSending={isSending}>
          <div className={styles.fields}>
            <FormField
              label={t(labels.name)}
              data-test="input-name"
              name="name"
              rules={{ required: t(labels.required) }}
            >
              <TextField />
            </FormField>
            <FormField
              label={t(labels.domain)}
              data-test="input-domain"
              name="domain"
              rules={{
                required: t(labels.required),
                pattern: {
                  value: DOMAIN_REGEX,
                  message: t(messages.invalidDomain),
                },
              }}
            >
              <TextField />
            </FormField>
            <FormField className={styles.full} name="id" label={t(labels.websiteId)}>
              <SiteIdInput data-test="text-field-websiteId" copyLabel={t(labels.copy)} />
            </FormField>
          </div>
        </ModalFormFields>
        <div className={styles.actions}>
          <ModalFormButtons isSending={isSending} hasError={!!error} />
        </div>
      </Form>
    </Panel>
  );
}
