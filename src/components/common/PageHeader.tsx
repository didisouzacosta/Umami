import { Column, Grid, Heading, Icon, Row, Text } from '@umami/react-zen';
import type { ReactNode } from 'react';
import Link from './Link';
import styles from './PageHeader.module.css';

export function PageHeader({
  title,
  titleSuffix,
  description,
  label,
  icon,
  showBorder = true,
  titleHref,
  inlineActions,
  children,
}: {
  title: string;
  titleSuffix?: ReactNode;
  description?: string;
  label?: ReactNode;
  icon?: ReactNode;
  showBorder?: boolean;
  titleHref?: string;
  /** Ação na linha do título em qualquer largura, com o `label` acima. Sem `titleSuffix` e `description`. */
  inlineActions?: boolean;
  allowEdit?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const heading = title && (
    <Heading size={{ base: 'lg', md: '2xl', lg: '3xl' }} className={styles.title}>
      {titleHref ? (
        <Link href={titleHref} className={styles.link}>
          {title}
        </Link>
      ) : (
        title
      )}
    </Heading>
  );

  if (inlineActions) {
    return (
      <div className={styles.inline} data-border={showBorder || undefined}>
        {icon && (
          <span className={styles.icon}>
            <Icon size="md" color="muted">
              {icon}
            </Icon>
          </span>
        )}
        {label && <div className={styles.label}>{label}</div>}
        {heading}
        <div className={styles.actions}>{children}</div>
      </div>
    );
  }

  return (
    <Grid
      columns={{ base: '1fr', md: '1fr 1fr' }}
      paddingY="6"
      marginBottom="6"
      border={showBorder ? 'bottom' : undefined}
    >
      <Column gap="2">
        {label}
        <Row alignItems="center" gap="3">
          {icon && (
            <Icon size="md" color="muted">
              {icon}
            </Icon>
          )}
          {heading}
          {titleSuffix && (
            <Row alignItems="center" alignSelf="center" style={{ flexShrink: 0 }}>
              {titleSuffix}
            </Row>
          )}
        </Row>
        {description && (
          <Text color="muted" truncate style={{ maxWidth: 600 }} title={description}>
            {description}
          </Text>
        )}
      </Column>
      <Row justifyContent="flex-end" alignItems="center">
        {children}
      </Row>
    </Grid>
  );
}
