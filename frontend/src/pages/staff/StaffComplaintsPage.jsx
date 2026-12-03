import { useState } from 'react';
import { Card } from '../../components/common/Card';
import { DataTable } from '../../components/common/DataTable';
import { FilterChip } from '../../components/common/FilterChip';
import { FormField } from '../../components/common/FormField';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ComplaintInspector } from '../../components/domain/ComplaintInspector';
import { useAuth, useData } from '../../context/useAppContexts';
import { useFilterAndSort } from '../../hooks/useFilterAndSort';
import { usePagination } from '../../hooks/usePagination';
import { useTranslation } from '../../hooks/useTranslation';

export function StaffComplaintsPage() {
  const { t } = useTranslation();
  const { complaints, config, globalSearch, updateComplaint } = useData();
  const { staffProfile, staffOfficers } = useAuth();

  const [scopeFilter, setScopeFilter] = useState('assigned');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [officerFilter, setOfficerFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);

  const categories = (config?.serviceCategories || []).map((c) => c.categoryName);
  const statuses = [
    'Submitted',
    'Under Review',
    'In Progress',
    'Overdue',
    'Resolved',
    'Rejected',
  ];

  const baseFiltered = useFilterAndSort(complaints, {
    search: globalSearch,
    searchFields: ['id', 'title', 'category', 'citizen.name'],
    filters: {
      status: statusFilter,
      category: categoryFilter,
      priority: priorityFilter,
    },
    sortBy: 'newest',
    dateField: 'submitted_at',
  });

  const filtered = baseFiltered.filter((item) => {
    if (scopeFilter === 'assigned' && staffProfile?.staff_id) {
      if (item.staff_id !== staffProfile.staff_id) return false;
    } else if (scopeFilter === 'unassigned') {
      if (item.staff_id !== null) return false;
    }

    if (officerFilter !== 'All') {
      const officerName = item.assigned_officer?.short_name || 'Unassigned';
      if (officerName !== officerFilter) return false;
    }
    return true;
  });

  const { currentPage, totalPages, pageItems, prevPage, nextPage } =
    usePagination(filtered, 6);

  const selectedComplaint =
    filtered.find((c) => c.id === selectedId) ||
    filtered[0] ||
    complaints.find((c) => c.id === selectedId) ||
    null;

  const columns = [
    {
      key: 'id',
      header: t('staff.id'),
      render: (r) => r.id.replace('SC-2026-', ''),
    },
    {
      key: 'citizen',
      header: t('staff.citizen'),
      render: (r) => r.citizen?.short_name || r.citizen?.name,
    },
    { key: 'title', header: t('staff.title') },
    {
      key: 'category',
      header: t('staff.category'),
      render: (r) => {
        const match = (config?.serviceCategories || []).find(
          (c) => c.categoryName === r.category
        );
        return match?.shortLabel || r.category;
      },
    },
    { key: 'submitted_label', header: t('staff.date') },
    {
      key: 'priority',
      header: t('staff.priority'),
      render: (r) => t(`priority.${r.priority}`),
    },
    {
      key: 'officer',
      header: t('staff.officer'),
      render: (r) => r.assigned_officer?.short_name || t('staff.unassigned'),
    },
    {
      key: 'status',
      header: t('staff.status'),
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: t('staff.actions'),
      render: (r) => (
        <button
          type="button"
          className="link-btn"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(r.id);
          }}
        >
          {t('common.view')}
        </button>
      ),
    },
  ];

  const startIdx = filtered.length === 0 ? 0 : (currentPage - 1) * 6 + 1;
  const endIdx = Math.min(currentPage * 6, filtered.length);

  return (
    <>
      <div className="row">
        <h1>{t('staff.complaintManagement')}</h1>
        <div className="row" style={{ gap: 8 }}>
          <FilterChip
            active={scopeFilter === 'assigned'}
            onClick={() => setScopeFilter('assigned')}
          >
            Assigned to Me
          </FilterChip>
          <FilterChip
            active={scopeFilter === 'unassigned'}
            onClick={() => setScopeFilter('unassigned')}
          >
            Unassigned
          </FilterChip>
          <FilterChip
            active={scopeFilter === 'all'}
            onClick={() => setScopeFilter('all')}
          >
            All Ward
          </FilterChip>
        </div>
      </div>

      <Card>
        <div className="g4">
          <FormField label={t('staff.status')} htmlFor="sc-status">
            <select
              id="sc-status"
              className="f"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">{t('common.all')}</option>
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {t(`status.${st}`)}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={t('staff.category')} htmlFor="sc-category">
            <select
              id="sc-category"
              className="f"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">{t('common.all')}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label={t('staff.priority')} htmlFor="sc-priority">
            <select
              id="sc-priority"
              className="f"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">{t('common.all')}</option>
              <option value="High">{t('priority.High')}</option>
              <option value="Medium">{t('priority.Medium')}</option>
              <option value="Low">{t('priority.Low')}</option>
            </select>
          </FormField>

          <FormField label={t('staff.assignedOfficer')} htmlFor="sc-officer">
            <select
              id="sc-officer"
              className="f"
              value={officerFilter}
              onChange={(e) => setOfficerFilter(e.target.value)}
            >
              <option value="All">{t('common.all')}</option>
              {staffOfficers.map((off) => (
                <option key={off.staffId} value={off.shortName}>
                  {off.shortName}
                </option>
              ))}
              <option value="Unassigned">{t('staff.unassigned')}</option>
            </select>
          </FormField>
        </div>
      </Card>

      <div className="cols" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <Card>
          <DataTable
            columns={columns}
            rows={pageItems}
            selectedKey={selectedComplaint?.id}
            onRowClick={(row) => setSelectedId(row.id)}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPrev={prevPage}
            onNext={nextPage}
            align="between"
            summaryText={t('common.showingRange', {
              start: startIdx,
              end: endIdx,
              total: filtered.length,
            })}
          />
        </Card>

        <ComplaintInspector
          key={selectedComplaint?.id || 'empty'}
          complaint={selectedComplaint}
          onUpdate={updateComplaint}
        />
      </div>
    </>
  );
}
