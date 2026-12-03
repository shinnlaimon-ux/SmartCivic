import { useTranslation } from '../../hooks/useTranslation';
import { Card } from '../common/Card';

export function AnnouncementDetail({ announcement }) {
  const { t } = useTranslation();
  if (!announcement) return null;

  return (
    <Card tinted>
      <h2>
        {t('announcements.detailPrefix')}: {announcement.title}
      </h2>
      <p style={{ color: 'var(--tx)' }}>{announcement.full_content}</p>
      <p style={{ fontSize: 13 }}>
        {announcement.department} · {announcement.published_date} ·{' '}
        {announcement.target_audience}
      </p>
    </Card>
  );
}
