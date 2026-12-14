import { Button, Icon } from '@umami/react-zen';
import { useMessages } from '@/components/hooks';
import { ChevronRight } from '@/components/icons';
import styles from './Pager.module.css';

export interface PagerProps {
  page: string | number;
  pageSize: string | number;
  count: string | number;
  isCapped?: boolean;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pager({ page, pageSize, count, isCapped, onPageChange }: PagerProps) {
  const { t, labels } = useMessages();
  const maxPage = pageSize && count ? Math.ceil(+count / +pageSize) : 0;
  const lastPage = page === maxPage;
  const firstPage = page === 1;
  const showNavigation = maxPage > 1 || isCapped;

  if (count === 0 || !maxPage) {
    return null;
  }

  const handlePageChange = (value: number) => {
    const nextPage = +page + +value;

    if (nextPage > 0 && nextPage <= maxPage) {
      onPageChange(nextPage);
    }
  };

  const displayCount = isCapped ? `10,000+` : (+count).toLocaleString();

  return (
    <div className={styles.pager}>
      <span>{t(labels.numberOfRecords, { x: displayCount })}</span>
      {showNavigation && (
        <div className={styles.navigation}>
          <span>
            {t(labels.pageOf, {
              current: page.toLocaleString(),
              total: maxPage.toLocaleString(),
            })}
          </span>
          {/* Os mesmos nomes dos botões da ocorrência de erro, já traduzidos nos 54 idiomas. */}
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={t('errorTracking.previous')}
            onPress={() => handlePageChange(-1)}
            isDisabled={firstPage}
          >
            <Icon size="sm" rotate={180}>
              <ChevronRight />
            </Icon>
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={t('errorTracking.next')}
            onPress={() => handlePageChange(1)}
            isDisabled={lastPage}
          >
            <Icon size="sm">
              <ChevronRight />
            </Icon>
          </Button>
        </div>
      )}
    </div>
  );
}
