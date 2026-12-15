import { Button, Loading, Slider, Switch } from '@umami/react-zen';
import { useEffect, useId, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyPlaceholder } from '@/components/common/EmptyPlaceholder';
import { Panel } from '@/components/common/Panel';
import { Alert } from '@/components/ds/Alert';
import { CodeBlock } from '@/components/ds/CodeBlock';
import {
  useLocale,
  useMessages,
  useSubscription,
  useUpdateQuery,
  useWebsite,
} from '@/components/hooks';
import { Video } from '@/components/icons';
import {
  formatSampleRate,
  fromSamplePercent,
  getHeatmapSettings,
  getNextRecorderConfig,
  getRecorderCode,
  HEATMAP_SAMPLE_RATE,
  toggleHeatmap,
  toSamplePercent,
} from '@/lib/heatmap-settings';
import type { RecorderConfig } from '@/lib/recorder';
import styles from './WebsiteReplaySettings.module.css';

// Cartão "Mapas de calor" (E3.3.1, L7.2). O replay saiu da tela, mas os campos dele continuam no envio
// (UMI-43 remove o resto). A lógica está em `lib/heatmap-settings`.
export function WebsiteReplaySettings({ websiteId }: { websiteId: string }) {
  const website = useWebsite();
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { locale } = useLocale();
  const { hasFeature, cloudMode, isLoading } = useSubscription(website?.teamId);
  const { mutateAsync, touch, toast, isPending, error } = useUpdateQuery(`/websites/${websiteId}`);
  const stored = website?.replayConfig;
  const settings = getHeatmapSettings(stored);
  const sampleLabelId = useId();

  const [enabled, setEnabled] = useState(settings.enabled);
  const [sampleRate, setSampleRate] = useState(settings.sampleRate);

  useEffect(() => {
    setEnabled(settings.enabled);
    setSampleRate(settings.sampleRate);
  }, [settings.enabled, settings.sampleRate]);

  const recorderCode = getRecorderCode({
    websiteId,
    cloudMode,
    cloudUrl: process.env.cloudUrl,
    basePath: process.env.basePath,
    origin: typeof window === 'undefined' ? undefined : window.location?.origin,
  });

  const save = (replayConfig: RecorderConfig) =>
    mutateAsync(
      { replayConfig },
      {
        onSuccess: async () => {
          toast(t(messages.saved));
          touch('websites');
          touch(`website:${websiteId}`);
        },
      },
    );

  const handleToggle = (value: boolean) =>
    toggleHeatmap({ value, previous: enabled, stored, sampleRate, setEnabled, save });

  const handleSave = async () => {
    try {
      await save(getNextRecorderConfig(stored, { enabled, sampleRate }));
    } catch {
      // A falha aparece pelo `error`.
    }
  };

  const errorMessage = !isPending ? getErrorMessage(error) : undefined;

  if (isLoading) {
    return (
      <Panel>
        <Loading placement="absolute" />
      </Panel>
    );
  }

  if (cloudMode && !hasFeature('replays')) {
    return (
      <Panel title={t(labels.heatmaps)} description={t(labels.heatmapDescription)}>
        <EmptyPlaceholder
          icon={<Video />}
          title={t(messages.upgradeRequired, { plan: 'Business' })}
        >
          <Button
            variant="primary"
            onPress={() => window.open(`${process.env.cloudUrl}/settings/billing`, '_blank')}
          >
            {t(labels.upgrade)}
          </Button>
        </EmptyPlaceholder>
      </Panel>
    );
  }

  return (
    <Panel
      title={t(labels.heatmaps)}
      description={t(labels.heatmapDescription)}
      className={styles.card}
      data-test="panel-heatmaps"
      toolbar={
        <div className={styles.toggle}>
          <Switch
            isSelected={enabled}
            onChange={handleToggle}
            isDisabled={isPending}
            aria-label={t(labels.heatmaps)}
          />
        </div>
      }
    >
      {errorMessage && <Alert variant="error" title={errorMessage} />}
      {enabled && (
        <div className={styles.body}>
          <div className={styles.sample}>
            <div className={styles.sampleHeader}>
              <span id={sampleLabelId} className={styles.sampleLabel}>
                {t(labels.sampleRate)}
              </span>
              <span className={styles.sampleValue}>{formatSampleRate(sampleRate, locale)}</span>
            </div>
            <Slider
              aria-labelledby={sampleLabelId}
              showValue={false}
              min={HEATMAP_SAMPLE_RATE.min}
              max={HEATMAP_SAMPLE_RATE.max}
              step={HEATMAP_SAMPLE_RATE.step}
              value={toSamplePercent(sampleRate)}
              onChange={value => setSampleRate(fromSamplePercent(value))}
              className={styles.slider}
            />
          </div>
          <hr className={styles.divider} />
          <div className={styles.code}>
            <h3 className={styles.codeTitle}>{t(labels.recorderCode)}</h3>
            <p className={styles.codeDescription}>{t(messages.recorderCode)}</p>
            <CodeBlock
              caption={t(labels.html)}
              code={recorderCode}
              action={
                <span className={styles.copy}>
                  <CopyButton value={recorderCode} label={t(labels.copy)} />
                </span>
              }
            />
          </div>
          <div className={styles.actions}>
            <Button variant="primary" onPress={handleSave} isDisabled={isPending}>
              {t(labels.save)}
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}
