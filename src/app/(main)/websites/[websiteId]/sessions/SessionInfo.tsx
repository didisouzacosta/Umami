import { Text } from '@umami/react-zen';
import { DateDistance } from '@/components/common/DateDistance';
import { Favicon } from '@/components/common/Favicon';
import { TypeIcon } from '@/components/common/TypeIcon';
import { Detail, Details } from '@/components/ds/Details';
import { useFormat, useLocale, useMessages, useRegionNames } from '@/components/hooks';
import {
  AppWindow,
  Calendar,
  Cpu,
  Earth,
  KeyRound,
  Landmark,
  Laptop,
  MapPin,
  Share2,
} from '@/components/icons';
import { Network } from '@/components/svg';
import { decodePunycodeDomain } from '@/lib/format';

export function SessionInfo({ data }) {
  const { locale } = useLocale();
  const { t, labels } = useMessages();
  const { formatValue } = useFormat();
  const { getRegionName } = useRegionNames(locale);
  const distinctId =
    data?.distinctIds?.length > 1
      ? `${data.distinctIds.length} linked IDs`
      : data?.distinctId?.trim();
  const stitchedSessionCount = data?.stitchedSessionCount;

  return (
    <Details>
      <Detail label={t(labels.distinctId)} icon={<KeyRound />}>
        {distinctId && <span>{distinctId}</span>}
      </Detail>

      <Detail label={t(labels.lastSeen)} icon={<Calendar />}>
        <DateDistance date={new Date(data.lastAt)} />
      </Detail>

      <Detail label={t(labels.firstSeen)} icon={<Calendar />}>
        <DateDistance date={new Date(data.firstAt)} />
      </Detail>

      <Detail
        label={t(labels.referrer)}
        icon={data?.referrerDomain ? <Favicon domain={data.referrerDomain} /> : <Share2 />}
      >
        {data?.referrerDomain && (
          <Text truncate title={data.referrerDomain}>
            <a href={`https://${data.referrerDomain}`} target="_blank" rel="noreferrer noopener">
              {decodePunycodeDomain(data.referrerDomain)}
            </a>
          </Text>
        )}
      </Detail>

      <Detail
        label={t(labels.country)}
        icon={data?.country ? <TypeIcon type="country" value={data.country} /> : <Earth />}
      >
        {data?.country && formatValue(data.country, 'country')}
      </Detail>

      <Detail label={t(labels.region)} icon={<MapPin />}>
        {getRegionName(data?.region)}
      </Detail>

      <Detail label={t(labels.city)} icon={<Landmark />}>
        {data?.city}
      </Detail>

      <Detail
        label={t(labels.browser)}
        icon={data?.browser ? <TypeIcon type="browser" value={data.browser} /> : <AppWindow />}
      >
        {data?.browser && formatValue(data.browser, 'browser')}
      </Detail>

      <Detail
        label={t(labels.os)}
        icon={
          data?.os ? (
            <TypeIcon type="os" value={data.os.toLowerCase().replaceAll(/\W/g, '-')} />
          ) : (
            <Cpu />
          )
        }
      >
        {data?.os && formatValue(data.os, 'os')}
      </Detail>

      <Detail
        label={t(labels.device)}
        icon={data?.device ? <TypeIcon type="device" value={data.device} /> : <Laptop />}
      >
        {data?.device && formatValue(data.device, 'device')}
      </Detail>

      {distinctId && stitchedSessionCount > 1 && (
        <Detail label="Linked sessions" icon={<Network />}>
          {stitchedSessionCount}
        </Detail>
      )}
    </Details>
  );
}
