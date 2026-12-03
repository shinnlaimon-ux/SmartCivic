import { useState } from 'react';
import { Card } from '../../components/common/Card';
import { FormField } from '../../components/common/FormField';
import { Pagination } from '../../components/common/Pagination';
import { ComplaintCard } from '../../components/domain/ComplaintCard';
import { useData } from '../../context/useAppContexts';
import { useFilterAndSort } from '../../hooks/useFilterAndSort';
import { usePagination } from '../../hooks/usePagination';
import { useTranslation } from '../../hooks/useTranslation';

export function MyComplaintsPage() {
  const { t } = useTranslation();
  const { complaints, config } = useData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = (config?.serviceCategories || []).map((c) => c.categoryName);
  const statuses = [
    'Submitted',
    'Under Review',
    'In Progress',
    'Overdue',
    'Resolved',
    'Rejected',
  ];

  const filtered = useFilterAndSort(complaints, {
    search,
    searchFields: ['id', 'title', 'category', 'location'],
    filters: {
      status: statusFilter,
      category: categoryFilter,
    },
    sortBy,
    dateField: 'submitted_at',
  });

  const { currentPage, totalPages, pageItems, prevPage, nextPage } =
    usePagination(filtered, 6);

  return (
    <>
      <h1>{t('complaints.heading')}</h1>

      <Card>
        <div className="g4">
          <FormField label={t('common.search')} htmlFor="mc-search">
            <input
              id="mc-search"
              className="f"
              placeholder={t('complaints.searchPlaceholder')}
              aria-label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </FormField>

          <FormField label={t('complaints.statusLabel')} htmlFor="mc-status">
            <select
              id="mc-status"
              className="f"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">{t('complaints.allStatuses')}</option>
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {t(`status.${st}`)}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label={t('complaints.categoryLabel')}
            htmlFor="mc-category"
          >
            <select
              id="mc-category"
              className="f"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">{t('complaints.allCategories')}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={t('complaints.sortLabel')} htmlFor="mc-sort">
            <select
              id="mc-sort"
              className="f"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">{t('complaints.newestFirst')}</option>
              <option value="oldest">{t('complaints.oldestFirst')}</option>
            </select>
          </FormField>
        </div>
      </Card>

      {pageItems.length === 0 ? (
        <Card>
          <p>{t('common.noResults')}</p>
        </Card>
      ) : (
        <div className="g2">
          {pageItems.map((complaint) => (
            <ComplaintCard key={complaint.id} complaint={complaint} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={prevPage}
        onNext={nextPage}
      />
    </>
  );
}
