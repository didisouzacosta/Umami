import { Icon, Tooltip, TooltipTrigger } from '@umami/react-zen';
import Link from '@/components/common/Link';
import { LinkButton } from '@/components/common/LinkButton';
import { SiteIcon } from '@/components/ds/SiteIcon';
import {
  useLoginQuery,
  useMessages,
  useNavigation,
  useShare,
  useTeamMembersQuery,
  useWebsite,
} from '@/components/hooks';
import { Pencil } from '@/components/icons';
import { ActiveUsers } from '@/components/metrics/ActiveUsers';
import { decodePunycodeDomain } from '@/lib/format';
import { canEditWebsite } from '@/lib/websites';
import styles from './WebsiteHeader.module.css';

// Cabeçalho do painel do site (E4.1.1, L8): ícone com a inicial, "N online" em cima do nome, o domínio
// embaixo e o lápis à direita. No share (`allowLink` falso) não há link nem lápis.
export function WebsiteHeader({
  showActions,
  allowLink = true,
}: {
  showActions?: boolean;
  allowLink?: boolean;
}) {
  const website = useWebsite();
  const { renderUrl, pathname } = useNavigation();
  const isSettings = pathname.endsWith('/settings');

  if (isSettings) {
    return null;
  }

  const domain = decodePunycodeDomain(website.domain);

  return (
    <header className={styles.header}>
      <SiteIcon name={website.name} domain={website.domain} size="xlarge" />
      <div className={styles.identity}>
        <div className={styles.online}>
          <ActiveUsers websiteId={website.id} allowLink={allowLink} />
        </div>
        <h2 className={styles.name}>
          {allowLink ? (
            <Link href={renderUrl(`/websites/${website.id}`, false)} className={styles.link}>
              {website.name}
            </Link>
          ) : (
            website.name
          )}
        </h2>
        {domain && (
          <p className={styles.domain} title={domain}>
            {domain}
          </p>
        )}
      </div>
      {/* Montado só fora do share: o login e os membros da equipe não são pedidos lá. */}
      {showActions && <WebsiteEditButton />}
    </header>
  );
}

function WebsiteEditButton() {
  const website = useWebsite();
  const share = useShare();
  const { user } = useLoginQuery();
  const { data: members } = useTeamMembersQuery(website.teamId);
  const { renderUrl } = useNavigation();
  const { t, labels } = useMessages();

  if (!canEditWebsite({ user, website, members: members?.data, isShare: !!share })) {
    return null;
  }

  return (
    <div className={styles.actions}>
      <TooltipTrigger delay={0}>
        <LinkButton
          href={renderUrl(`/websites/${website.id}/settings`, false)}
          variant="outline"
          size="icon"
          aria-label={t(labels.edit)}
        >
          <Icon>
            <Pencil />
          </Icon>
        </LinkButton>
        <Tooltip>{t(labels.edit)}</Tooltip>
      </TooltipTrigger>
    </div>
  );
}
