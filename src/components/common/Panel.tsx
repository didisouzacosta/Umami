import {
  Button,
  Column,
  type ColumnProps,
  Heading,
  Icon,
  Text,
  Tooltip,
  TooltipTrigger,
} from '@umami/react-zen';
import { type CSSProperties, type ReactNode, useState } from 'react';
import { RefreshCard } from '@/components/common/RefreshCard';
import { useMessages } from '@/components/hooks';
import { Maximize, X } from '@/components/icons';
import styles from './Panel.module.css';

export interface PanelProps extends ColumnProps {
  title?: string;
  description?: string;
  allowFullscreen?: boolean;
  toolbar?: ReactNode;
}

export function Panel({
  title,
  description,
  allowFullscreen,
  toolbar,
  className,
  style,
  children,
  height,
  width,
  ...props
}: PanelProps) {
  const { t, labels } = useMessages();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <Column
      paddingY={{ base: '4', md: '6' }}
      paddingX={{ base: '4', md: '6' }}
      border
      backgroundColor="surface"
      position="relative"
      gap="4"
      data-slot="panel"
      {...props}
      className={[styles.panel, isFullscreen && styles.fullscreen, className]
        .filter(Boolean)
        .join(' ')}
      style={isFullscreen ? style : ({ ...style, height, width } as CSSProperties)}
    >
      <RefreshCard>
        {(title || description || toolbar || allowFullscreen) && (
          <div className={styles.header}>
            {(title || description) && (
              <div className={styles.heading}>
                {title && <Heading className={styles.title}>{title}</Heading>}
                {description && <Text className={styles.description}>{description}</Text>}
              </div>
            )}
            {(toolbar || allowFullscreen) && (
              <div className={styles.tools}>
                {toolbar}
                {allowFullscreen &&
                  (isFullscreen ? (
                    <Button
                      size="sm"
                      variant="quiet"
                      aria-label={t(labels.close)}
                      onPress={handleFullscreen}
                    >
                      <Icon>
                        <X />
                      </Icon>
                    </Button>
                  ) : (
                    <TooltipTrigger delay={0}>
                      <Button
                        size="sm"
                        variant="quiet"
                        aria-label={t(labels.maximize)}
                        onPress={handleFullscreen}
                      >
                        <Icon>
                          <Maximize />
                        </Icon>
                      </Button>
                      <Tooltip>{t(labels.maximize)}</Tooltip>
                    </TooltipTrigger>
                  ))}
              </div>
            )}
          </div>
        )}
        {children}
      </RefreshCard>
    </Column>
  );
}
