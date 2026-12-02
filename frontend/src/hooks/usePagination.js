import { useMemo, useState } from 'react';

export function usePagination(items, pageSize = 6) {
  const [requestedPage, setRequestedPage] = useState(1);

  const totalItems = (items || []).length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return (items || []).slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  const setPage = (nextPage) => {
    setRequestedPage(Math.min(Math.max(1, nextPage), totalPages));
  };

  return {
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    pageItems,
    setPage,
    nextPage: () => setPage(currentPage + 1),
    prevPage: () => setPage(currentPage - 1),
  };
}
