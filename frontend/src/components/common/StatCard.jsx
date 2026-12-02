import { Card } from './Card';

export function StatCard({ label, value, tinted = false }) {
  return (
    <Card tinted={tinted}>
      <p>{label}</p>
      <span className="n">{value}</span>
    </Card>
  );
}
