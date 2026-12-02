import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DataTable } from '../../components/common/DataTable';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { HorizontalBarChart } from '../../components/domain/HorizontalBarChart';
import { TrendLineChart } from '../../components/domain/TrendLineChart';
import { useAuth, useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';
import { useNavigate } from '../../routes/routerHooks';

export function StaffDashboardPage() {
  const { t } = useTranslation();
  const { staffProfile } = useAuth();
  const { analytics, complaints, globalSearch } = useData();
  const navigate = useNavigate();

  const liveNew = complaints.filter((c) => c.status === 'Submitted').length;
  const livePending = complaints.filter((c) => c.status === 'Under Review').length;
  const liveInProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const liveResolved = complaints.filter((c) => c.status === 'Resolved').length;

  const baseKpis = analytics?.kpis || {
    total: 0,
    newCount: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  };

  // Combine historical ward archive baseline (analytics.json) with live complaint deltas
  const extraCount = Math.max(0, complaints.length - 8);
  const kpis = {
    total: baseKpis.total + extraCount,
    newCount: Math.max(liveNew, baseKpis.newCount + extraCount),
    pending: Math.max(livePending, baseKpis.pending),
    inProgress: Math.max(liveInProgress, baseKpis.inProgress),
    resolved: Math.max(liveResolved, baseKpis.resolved),
  };

  const q = globalSearch.trim().toLowerCase();
  const recentRows = complaints
    .filter(
      (c) =>
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const columns = [
    { key: 'id', header: t('staff.id'), render: (r) => r.id.replace('SC-2026-', 'SC-') },
    { key: 'title', header: t('staff.title') },
    {
      key: 'priority',
      header: t('staff.priority'),
      render: (r) => t(`priority.${r.priority}`),
    },
    {
      key: 'status',
      header: t('staff.status'),
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  const priorityOverview = analytics?.priorityOverview || {
    High: 0,
    Medium: 0,
    Low: 0,
  };

  return (
    <>
      <div>
        <h1>
          {t('staff.goodMorning', {
            name: staffProfile?.firstName || 'Ravinder',
          })}
        </h1>
        <p>{t('staff.newComplaintsSummary', { count: kpis.newCount })}</p>
      </div>

      <div className="g5">
        <StatCard label={t('staff.total')} value={kpis.total} />
        <StatCard label={t('staff.new')} value={kpis.newCount} />
        <StatCard label={t('staff.pending')} value={kpis.pending} />
        <StatCard label={t('staff.inProgress')} value={kpis.inProgress} />
        <StatCard label={t('staff.resolved')} value={kpis.resolved} />
      </div>

      <div className="g3">
        <HorizontalBarChart
          title={t('staff.byCategory')}
          items={analytics?.byCategory || []}
        />
        <HorizontalBarChart
          title={t('staff.statusDistribution')}
          items={analytics?.statusDistribution || []}
        />
        <TrendLineChart
          title={t('staff.trend6Months')}
          data={analytics?.sixMonthTrend || []}
        />
      </div>

      <div className="cols">
        <Card>
          <h3>{t('staff.recentComplaints')}</h3>
          <DataTable
            columns={columns}
            rows={recentRows}
            onRowClick={() => navigate('/staff/complaints')}
          />
        </Card>

        <Card>
          <h3>{t('staff.priorityOverview')}</h3>
          <p>
            {t('priority.High')} {priorityOverview.High} · {t('priority.Medium')}{' '}
            {priorityOverview.Medium} · {t('priority.Low')}{' '}
            {priorityOverview.Low}
          </p>
          <h3>{t('staff.quickActions')}</h3>
          <Button to="/staff/complaints">{t('staff.reviewNew')}</Button>
          <Button variant="secondary" to="/staff/announcements">
            {t('staff.postAnnouncement')}
          </Button>
        </Card>
      </div>
    </>
  );
}
