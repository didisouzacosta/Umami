import { Checkbox, FormField, Loading, Switch, TextField } from '@umami/react-zen';
import { useEffect, useState } from 'react';
import { ModalForm } from '@/components/ds/ModalForm';
import { useApi, useConfig, useMessages, useModified } from '@/components/hooks';
import { ThemeModeSelector } from '@/components/input/ThemeModeSelector';
import {
  getShareFormDefaults,
  getShareParameters,
  isShareFormIncomplete,
  type ShareFormValues,
} from '@/lib/share-form';
import { getShareUrl } from '@/lib/share-url';
import { SHARE_NAV_ITEMS } from './constants';
import styles from './ShareEditForm.module.css';

export function ShareEditForm({
  shareId,
  websiteId,
  onSave,
  onClose,
}: {
  shareId?: string;
  websiteId?: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { t, labels, getErrorMessage } = useMessages();
  const { cloudMode } = useConfig();
  const { get, post } = useApi();
  const { touch } = useModified();
  const { modified } = useModified('shares');
  const [share, setShare] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(!!shareId);
  const [error, setError] = useState<any>(null);

  const isEditing = !!shareId;

  const getUrl = (slug: string) =>
    getShareUrl(slug, {
      cloudMode,
      cloudUrl: process.env.cloudUrl,
      origin: window?.location.origin,
      basePath: process.env.basePath,
    });

  useEffect(() => {
    if (!shareId) return;

    const loadShare = async () => {
      setIsLoading(true);
      try {
        const data = await get(`/share/id/${shareId}`);
        setShare(data);
      } finally {
        setIsLoading(false);
      }
    };
    loadShare();
  }, [shareId, modified]);

  const handleSubmit = async (data: ShareFormValues) => {
    const parameters = getShareParameters(data);

    setError(null);

    try {
      if (isEditing) {
        await post(`/share/id/${shareId}`, {
          name: data.name,
          slug: share.slug,
          parameters,
        });
      } else {
        await post(`/websites/${websiteId}/shares`, {
          name: data.name,
          parameters,
        });
      }
      touch('shares');
      onSave?.();
      onClose?.();
    } catch (e) {
      setError(e);
    }
  };

  if (isLoading) {
    return <Loading placement="absolute" />;
  }

  const url = isEditing ? getUrl(share?.slug || '') : null;

  const defaultValues = getShareFormDefaults(share);

  return (
    <ModalForm
      onSubmit={handleSubmit}
      error={getErrorMessage(error)}
      onClose={onClose}
      isSubmitDisabled={({ watch }) => isShareFormIncomplete(watch())}
      defaultValues={defaultValues}
    >
      {({ watch, setValue }) => (
        <>
          {url && (
            <TextField
              label={t(labels.shareUrl)}
              value={url}
              className={styles.url}
              asTextArea
              rows={1}
              isReadOnly
              allowCopy
            />
          )}
          <FormField label={t(labels.name)} name="name" rules={{ required: t(labels.required) }}>
            <TextField autoComplete="off" autoFocus={!isEditing} />
          </FormField>
          <div className={styles.options}>
            <FormField label={t(labels.theme)} name="theme">
              <ThemeModeSelector
                value={watch('theme')}
                includeSystem
                onChange={value => setValue('theme', value, { shouldDirty: true })}
              />
            </FormField>
            <FormField label={t(labels.filters)} name="allowFilter" className={styles.filters}>
              <Switch
                isSelected={watch('allowFilter')}
                onChange={value => setValue('allowFilter', value, { shouldDirty: true })}
              >
                {t(labels.filtersEnabled)}
              </Switch>
            </FormField>
          </div>
          <hr className={styles.divider} />
          <div className={styles.sections}>
            {SHARE_NAV_ITEMS.map(section => (
              <div key={section.section} className={styles.section}>
                <h3 className={styles.sectionTitle}>{t((labels as any)[section.section])}</h3>
                <div className={styles.items}>
                  {section.items.map(item => (
                    <FormField key={item.id} name={item.id}>
                      <Checkbox>{t((labels as any)[item.label])}</Checkbox>
                    </FormField>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </ModalForm>
  );
}
