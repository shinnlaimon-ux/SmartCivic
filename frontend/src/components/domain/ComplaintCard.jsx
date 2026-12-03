import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { StatusBadge } from '../common/StatusBadge';

export function ComplaintCard({ complaint }) {
  const { t } = useTranslation();

  return (
    <Card>
      <div className="row">
        <b>{complaint.id}</b>
        <StatusBadge status={complaint.status} />
      </div>
      <h3>{complaint.title}</h3>
      <p>
        {complaint.category} · Submitted {complaint.submitted_label} · Updated{' '}
        {complaint.updated_label}
      </p>
      <Button variant="secondary" to={`/complaints/${complaint.id}`}>
        {t('common.viewDetails')}
      </Button>
    </Card>
  );
}
