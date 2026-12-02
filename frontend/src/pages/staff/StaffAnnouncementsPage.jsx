import { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmBox } from '../../components/common/ConfirmBox';
import { DataTable } from '../../components/common/DataTable';
import { FilterChip } from '../../components/common/FilterChip';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AnnouncementDetail } from '../../components/domain/AnnouncementDetail';
import { AnnouncementForm } from '../../components/domain/AnnouncementForm';
import { useData } from '../../context/useAppContexts';
import { useTranslation } from '../../hooks/useTranslation';

export function StaffAnnouncementsPage() {
  const { t } = useTranslation();
  const {
    announcements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useData();

  const [tab, setTab] = useState('All');
  const [editingItem, setEditingItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);

  const filtered = announcements.filter((item) => {
    if (tab === 'Drafts') return item.status === 'Draft';
    if (tab === 'Published') return item.status === 'Published';
    return true;
  });

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    const { type, item } = pendingAction;
    if (type === 'delete') {
      deleteAnnouncement(item.id);
      if (editingItem?.id === item.id) setEditingItem(null);
      if (previewItem?.id === item.id) setPreviewItem(null);
    } else if (type === 'publish') {
      updateAnnouncement(item.id, {
        status: 'Published',
        publishedDate:
          item.publishedDate === '—' ? 'Today' : item.publishedDate,
      });
    } else if (type === 'unpublish') {
      updateAnnouncement(item.id, { status: 'Draft', publishedDate: '—' });
    }
    setPendingAction(null);
  };

  const handleSaveForm = (payload) => {
    if (payload.id) {
      updateAnnouncement(payload.id, {
        title: payload.title,
        shortTitle: payload.title.slice(0, 28),
        category: payload.category,
        summary: payload.summary,
        fullContent: payload.fullContent,
        publishedDate:
          payload.status === 'Published' ? payload.publishedDate : '—',
        targetAudience: payload.targetAudience,
        attachments: payload.attachments,
        status: payload.status,
      });
      setEditingItem(null);
    } else {
      createAnnouncement(payload);
    }
  };

  const columns = [
    {
      key: 'shortTitle',
      header: t('staff.title'),
      render: (r) => r.shortTitle || r.title,
    },
    { key: 'category', header: t('staff.category') },
    {
      key: 'status',
      header: t('staff.status'),
      render: (r) => <StatusBadge status={r.status} />,
    },
    { key: 'publishedDate', header: t('staff.date') },
    {
      key: 'actions',
      header: t('staff.actions'),
      render: (r) => (
        <span style={{ whiteSpace: 'nowrap' }}>
          <button
            type="button"
            className="link-btn"
            onClick={() => setEditingItem(r)}
          >
            {t('common.edit')}
          </button>
          {' · '}
          <button
            type="button"
            className="link-btn"
            onClick={() => setPreviewItem(r)}
          >
            {t('common.preview')}
          </button>
          {' · '}
          {r.status === 'Published' ? (
            <button
              type="button"
              className="link-btn"
              onClick={() => setPendingAction({ type: 'unpublish', item: r })}
            >
              {t('common.unpublish')}
            </button>
          ) : (
            <button
              type="button"
              className="link-btn"
              onClick={() => setPendingAction({ type: 'publish', item: r })}
            >
              {t('common.publish')}
            </button>
          )}
          {' · '}
          <button
            type="button"
            className="link-btn"
            onClick={() => setPendingAction({ type: 'delete', item: r })}
          >
            {t('common.delete')}
          </button>
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="row">
        <h1>{t('staff.manageAnnouncements')}</h1>
        <Button onClick={() => setEditingItem(null)}>
          {t('staff.createAnnouncement')}
        </Button>
      </div>

      <div className="cols" style={{ gridTemplateColumns: '3fr 2fr' }}>
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <FilterChip active={tab === 'All'} onClick={() => setTab('All')}>
              {t('common.all')}
            </FilterChip>
            <FilterChip
              active={tab === 'Drafts'}
              onClick={() => setTab('Drafts')}
            >
              {t('staff.drafts')}
            </FilterChip>
            <FilterChip
              active={tab === 'Published'}
              onClick={() => setTab('Published')}
            >
              {t('staff.published')}
            </FilterChip>
          </div>

          <Card>
            <DataTable columns={columns} rows={filtered} />
          </Card>

          {pendingAction && (
            <ConfirmBox
              title={t('staff.confirmAnnouncementAction')}
              message={`${pendingAction.item.title} — ${t('staff.confirmAnnouncementBody')}`}
              cancelLabel={t('common.cancel')}
              confirmLabel={t('common.confirm')}
              confirmVariant={
                pendingAction.type === 'delete' ? 'danger' : 'primary'
              }
              onCancel={() => setPendingAction(null)}
              onConfirm={handleConfirmAction}
            />
          )}

          {previewItem && (
            <AnnouncementDetail
              announcement={previewItem}
              allAnnouncements={announcements}
            />
          )}
        </div>

        <AnnouncementForm
          key={editingItem?.id || 'new'}
          editingItem={editingItem}
          onSave={handleSaveForm}
          onCancelEdit={() => setEditingItem(null)}
        />
      </div>
    </>
  );
}
