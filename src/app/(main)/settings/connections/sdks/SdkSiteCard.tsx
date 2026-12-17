import { useTrackingCode } from '@/app/(main)/websites/[websiteId]/settings/WebsiteTrackingCode';
import { useMessages } from '@/components/hooks';
import {
  EVENTS_HTML_EXAMPLE,
  EVENTS_JS_EXAMPLE,
  SCRIPT_OPTIONS,
  type ScriptOption,
  SDK_NAMES,
} from '@/lib/connections/sdks';
import { SdkCard } from './SdkCard';
import { SdkCodeBlock } from './SdkCodeBlock';
import styles from './SdksPage.module.css';

const OPTION_MESSAGES: Record<ScriptOption, string> = {
  'data-domains': 'sdkDataDomains',
  'data-exclude-search': 'sdkDataExcludeSearch',
  'data-tag': 'sdkDataTag',
};

/** Cartão "Site": o mesmo script das configurações do site, as opções dele e os eventos. */
export function SdkSiteCard({ websiteId }: { websiteId: string }) {
  const { t, labels, messages } = useMessages();
  const code = useTrackingCode(websiteId);

  return (
    <SdkCard
      title={t(labels.website)}
      description={t(messages.sdkSiteDescription)}
      badge={t(labels.html)}
    >
      <SdkCodeBlock caption={t(labels.html)} code={code} />
      <section className={styles.section}>
        <h3 className={styles.subtitle}>{t(labels.scriptOptions)}</h3>
        <dl className={styles.options}>
          {SCRIPT_OPTIONS.map(name => (
            <div key={name} className={styles.option}>
              <dt className={styles.optionName}>{name}</dt>
              <dd className={styles.optionDescription}>{t(messages[OPTION_MESSAGES[name]])}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h3 className={styles.subtitle}>{t(labels.sdkEvents)}</h3>
          <p className={styles.text}>{t(messages.sdkEventsDescription)}</p>
        </div>
        <div className={styles.codes}>
          <SdkCodeBlock caption={t(labels.html)} code={EVENTS_HTML_EXAMPLE} />
          <SdkCodeBlock caption={SDK_NAMES.javascript} code={EVENTS_JS_EXAMPLE} />
        </div>
      </section>
    </SdkCard>
  );
}
