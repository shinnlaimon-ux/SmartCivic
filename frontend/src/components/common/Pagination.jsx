import { useTranslation } from '../../hooks/useTranslation';
import { Button } from './Button';

export function Pagination({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  summaryText,
  align = 'center',
}) {
  const { t } = useTranslation();

  return (
    <div
      className="row"
      style={{
        justifyContent: align === 'between' ? 'space-between' : 'center',
      }}
    >
      {align === 'between' && summaryText && <span>{summaryText}</span>}
      <div className="row" style={{ gap: 10 }}>
        <Button
          variant="secondary"
          disabled={currentPage <= 1}
          onClick={onPrev}
        >
          {t('common.previous')}
        </Button>
        {align !== 'between' && (
          <span>
            {t('common.pageOf', { page: currentPage, total: totalPages })}
          </span>
        )}
        <Button
          variant="secondary"
          disabled={currentPage >= totalPages}
          onClick={onNext}
        >
          {t('common.next')}
        </Button>
      </div>
    </div>
  );
}
