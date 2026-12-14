import { Grid, type GridProps } from '@umami/react-zen';
import { createContext, type ReactNode, useContext } from 'react';
import { RefreshCard } from '@/components/common/RefreshCard';
import styles from './MetricsBar.module.css';

const FLUID_COLUMNS = 'repeat(auto-fit, minmax(160px, 1fr))';

const MetricsBarJoinedContext = createContext(false);

/** True inside a joined `MetricsBar`, where the bar draws the border and background, not each card. */
export function useMetricsBarJoined() {
  return useContext(MetricsBarJoinedContext);
}

export interface MetricsBarProps extends GridProps {
  /** Group the cards in one bordered container, separated by divider lines. Set false for separate cards. */
  joined?: boolean;
  children?: ReactNode;
}

export function MetricsBar({
  joined = true,
  columns = FLUID_COLUMNS,
  children,
  ...props
}: MetricsBarProps) {
  if (joined) {
    const fill = columns === FLUID_COLUMNS ? styles.fluid : styles.pairs;

    return (
      <div className={styles.bar}>
        <RefreshCard>
          <Grid columns={columns} className={`${styles.joined} ${fill}`} {...props}>
            <MetricsBarJoinedContext.Provider value={true}>
              {children}
            </MetricsBarJoinedContext.Provider>
          </Grid>
        </RefreshCard>
      </div>
    );
  }

  return (
    <Grid columns={columns} gap {...props}>
      {children}
    </Grid>
  );
}
