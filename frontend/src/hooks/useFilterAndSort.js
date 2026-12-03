import { useMemo } from 'react';

export function useFilterAndSort(
  items,
  {
    search = '',
    searchFields = ['id', 'title'],
    filters = {},
    sortBy = 'newest',
    dateField = 'submittedAt',
  }
) {
  return useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = (items || []).filter((item) => {
      if (q) {
        const matchesQuery = searchFields.some((field) => {
          const val = field
            .split('.')
            .reduce((acc, part) => (acc ? acc[part] : undefined), item);
          return String(val || '').toLowerCase().includes(q);
        });
        if (!matchesQuery) return false;
      }

      for (const [key, filterVal] of Object.entries(filters)) {
        if (!filterVal || filterVal === 'All' || filterVal.startsWith('All ')) {
          continue;
        }
        const itemVal = key
          .split('.')
          .reduce((acc, part) => (acc ? acc[part] : undefined), item);
        if (String(itemVal || '') !== filterVal) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const timeA = new Date(a[dateField] || 0).getTime();
      const timeB = new Date(b[dateField] || 0).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });

    return sorted;
  }, [items, search, searchFields, filters, sortBy, dateField]);
}
