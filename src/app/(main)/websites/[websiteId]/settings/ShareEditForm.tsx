import {
  Checkbox,
  Column,
  FormField,
  Grid,
  ListSeparator,
  Loading,
  Switch,
  Text,
  TextField,
} from '@umami/react-zen';
import { useEffect, useState } from 'react';
import { ModalForm } from '@/components/ds/ModalForm';
import { useApi, useConfig, useMessages, useModified } from '@/components/hooks';
import { ThemeModeSelector } from '@/components/input/ThemeModeSelector';
import { getShareUrl } from '@/lib/share-url';
import { SHARE_NAV_ITEMS } from './constants';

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

  const handleSubmit = async (data: any) => {
    const parameters: Record<string, boolean | string | undefined> = {};
    SHARE_NAV_ITEMS.forEach(section => {
      section.items.forEach(item => {
        parameters[item.id] = data[item.id] ?? false;
      });
    });
    parameters.allowFilter = data.allowFilter ?? true;
    parameters.theme = data.theme === 'system' ? undefined : data.theme;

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

  // Build default values from share parameters
  const defaultValues: Record<string, any> = {
    name: share?.name || '',
    allowFilter: share?.parameters?.allowFilter ?? true,
    theme: share?.parameters?.theme || 'system',
  };
  SHARE_NAV_ITEMS.forEach(section => {
    section.items.forEach(item => {
      const defaultSelected = item.id === 'overview' || item.id === 'events';
      defaultValues[item.id] = share?.parameters?.[item.id] ?? defaultSelected;
    });
  });

  // Get all item ids for validation
  const allItemIds = SHARE_NAV_ITEMS.flatMap(section => section.items.map(item => item.id));
  const isIncomplete = ({ watch }) => {
    const values = watch();

    return !values.name || !allItemIds.some(id => values[id]);
  };

  return (
    <ModalForm
      onSubmit={handleSubmit}
      error={getErrorMessage(error)}
      onClose={onClose}
      isSubmitDisabled={isIncomplete}
      defaultValues={defaultValues}
    >
      {({ watch, setValue }) => {
        return (
          <Column gap="6">
            {url && <TextField label={t(labels.shareUrl)} value={url} isReadOnly allowCopy />}
            <FormField label={t(labels.name)} name="name" rules={{ required: t(labels.required) }}>
              <TextField autoComplete="off" autoFocus={!isEditing} />
            </FormField>
            <Grid columns={{ base: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap="3">
              <FormField label={t(labels.filters)} name="allowFilter">
                <Switch
                  isSelected={watch('allowFilter')}
                  onChange={value => setValue('allowFilter', value, { shouldDirty: true })}
                >
                  {t(labels.filtersEnabled)}
                </Switch>
              </FormField>
              <FormField label={t(labels.theme)} name="theme">
                <ThemeModeSelector
                  value={watch('theme')}
                  includeSystem
                  onChange={value => setValue('theme', value, { shouldDirty: true })}
                />
              </FormField>
            </Grid>
            <ListSeparator />
            <Grid columns={{ base: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap="3">
              {SHARE_NAV_ITEMS.map(section => (
                <Column key={section.section} gap="3">
                  <Text weight="bold">{t((labels as any)[section.section])}</Text>
                  <Column gap="1">
                    {section.items.map(item => (
                      <FormField key={item.id} name={item.id}>
                        <Checkbox>{t((labels as any)[item.label])}</Checkbox>
                      </FormField>
                    ))}
                  </Column>
                </Column>
              ))}
            </Grid>
          </Column>
        );
      }}
    </ModalForm>
  );
}
