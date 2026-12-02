import { useTranslation } from '../../hooks/useTranslation';
import { AttachmentChip } from '../common/AttachmentChip';
import { Card } from '../common/Card';

export function AnnouncementDetail({ announcement, allAnnouncements = [], onSelectRelated }) {
  const { t } = useTranslation();
  if (!announcement) return null;

  const relatedItems = (announcement.relatedIds || [])
    .map((rid) => allAnnouncements.find((a) => a.id === rid))
    .filter(Boolean);

  return (
    <Card tinted>
      <h2>
        {t('announcements.detailPrefix')}: {announcement.title}
      </h2>
      <p style={{ color: 'var(--tx)' }}>{announcement.fullContent}</p>
      <p style={{ fontSize: 13 }}>
        {announcement.department} · {announcement.publishedDate} ·{' '}
        {announcement.targetAudience}
      </p>
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        {(announcement.attachments || []).map((att) => (
          <AttachmentChip key={att.name} name={att.name} size={att.size} />
        ))}
        {relatedItems.length > 0 && (
          <span>
            {t('announcements.relatedPrefix')}:{' '}
            {relatedItems.map((rel, idx) => (
              <span key={rel.id}>
                {idx > 0 && ' · '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onSelectRelated?.(rel)}
                >
                  {rel.shortTitle || rel.title}
                </button>
              </span>
            ))}
          </span>
        )}
      </div>
    </Card>
  );
}
