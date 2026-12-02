import { useTranslation } from '../../hooks/useTranslation';

const STATUS_BADGE_MAP = {
  Submitted: 'sub',
  Draft: 'sub',
  'Under Review': 'rev',
  Pending: 'rev',
  'In Progress': 'prg',
  Resolved: 'res',
  Published: 'res',
  Rejected: 'rej',
  Overdue: 'rej',
};

export function StatusBadge({ status, label, className = '' }) {
  const { t } = useTranslation();
  const badgeVariant = STATUS_BADGE_MAP[status] || 'sub';
  const translated = label || t(`status.${status}`);
  const display =
    translated === `status.${status}` ? status : translated;

  return <span className={`bd ${badgeVariant} ${className}`.trim()}>{display}</span>;
}
