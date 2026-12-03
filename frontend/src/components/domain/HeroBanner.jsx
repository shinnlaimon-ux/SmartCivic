import { Button } from '../common/Button';
import { StatusBadge } from '../common/StatusBadge';

export function HeroBanner({ badge, title, subtitle, ctaLabel, ctaTo, onCtaClick }) {
  return (
    <div className="hero">
      {badge && <StatusBadge status="Submitted" label={badge} />}
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {ctaLabel && (
        <Button variant="hero" to={ctaTo} onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}
