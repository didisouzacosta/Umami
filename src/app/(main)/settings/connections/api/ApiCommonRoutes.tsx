import { Badge } from '@umami/react-zen';
import { Fragment } from 'react';
import { Panel } from '@/components/common/Panel';
import { useMessages } from '@/components/hooks';
import { connectionsApiMessages } from '@/components/messages';
import { API_COMMON_ROUTES } from '@/lib/connections/api';
import styles from './ApiPage.module.css';

/** No celular, o caminho quebra depois de uma barra, como no quadro, e não no meio de um nome. */
function BreakablePath({ path }: { path: string }) {
  return path.split('/').map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}

export function ApiCommonRoutes() {
  const { t } = useMessages();

  return (
    <Panel
      title={t(connectionsApiMessages.commonRoutesTitle)}
      description={t(connectionsApiMessages.commonRoutesDescription, { param: '{websiteId}' })}
    >
      <ul className={styles.routes}>
        {API_COMMON_ROUTES.map(({ method, path, description }) => (
          <li key={`${method} ${path}`} className={styles.route}>
            <span className={styles.method}>
              <Badge variant={method === 'GET' ? 'info' : 'primary'}>{method}</Badge>
            </span>
            <span className={styles.routeText}>
              <code className={styles.path}>
                <BreakablePath path={path} />
              </code>
              <span className={styles.text}>{t(description)}</span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
