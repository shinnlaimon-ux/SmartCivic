import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { StatusBadge } from '../common/StatusBadge';

export function AnnouncementCard({ announcement, onReadMore }) {
  const { t } = useTranslation();

  return (
    <Card>
      <div className="img" role="img" aria-label={`Photo: ${announcement.title}`}>
        Photo
      </div>
      <div>
        <StatusBadge status="Submitted" label={announcement.category} />
      </div>
      <h3>{announcement.title}</h3>
      <p>{announcement.summary}</p>
      <p>
        {announcement.departmentShort || announcement.department} ·{' '}
        {announcement.publishedDate}
      </p>
      <Button variant="secondary" onClick={() => onReadMore(announcement)}>
        {t('common.readMore')}
      </Button>
    </Card>
  );
}
