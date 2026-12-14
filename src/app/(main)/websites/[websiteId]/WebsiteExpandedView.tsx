import { Column, Grid, Row } from '@umami/react-zen';
import { WebsiteExpandedMenu } from '@/app/(main)/websites/[websiteId]/WebsiteExpandedMenu';
import { OverlayScrollArea } from '@/components/common/OverlayScrollArea';
import { MobileMenuButton } from '@/components/input/MobileMenuButton';
import { MetricsExpandedTable } from '@/components/metrics/MetricsExpandedTable';

export function WebsiteExpandedView({
  websiteId,
  view,
  title,
  excludedIds = [],
}: {
  websiteId: string;
  view: string;
  title: string;
  excludedIds?: string[];
}) {
  return (
    <Column height="100%" minHeight="0" gap>
      <Row id="expanded-mobile-menu-button" display={{ base: 'flex', md: 'none' }}>
        <MobileMenuButton>
          {({ close }) => {
            return (
              <Column padding="3">
                <WebsiteExpandedMenu excludedIds={excludedIds} onItemClick={close} />
              </Column>
            );
          }}
        </MobileMenuButton>
      </Row>
      <Grid
        columns={{ base: '1fr', md: 'auto 1fr' }}
        rows="minmax(0, 1fr)"
        gap="6"
        minHeight="0"
        flexGrow={1}
      >
        <Column
          id="metrics-expanded-menu"
          display={{ base: 'none', md: 'flex' }}
          width="240px"
          gap="6"
          border="right"
          paddingRight="3"
          minHeight="0"
          overflow="hidden"
        >
          <OverlayScrollArea style={{ height: '100%' }}>
            <WebsiteExpandedMenu excludedIds={excludedIds} />
          </OverlayScrollArea>
        </Column>
        <Column id="metrics-expanded-table" minWidth="0" minHeight="0">
          <MetricsExpandedTable title={title} type={view} websiteId={websiteId} />
        </Column>
      </Grid>
    </Column>
  );
}
